import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { ParsedQs } from "qs";
import type { createCreateArticleUseCase } from "../../core/use-cases/articles/createArticle";
import type { createGetArticleUseCase } from "../../core/use-cases/articles/getArticle";
import type { createListArticlesUseCase } from "../../core/use-cases/articles/listArticles";
import type { createGetArticleFeedUseCase } from "../../core/use-cases/articles/getArticleFeed";
import type { createUpdateArticleUseCase } from "../../core/use-cases/articles/updateArticle";
import type { createDeleteArticleUseCase } from "../../core/use-cases/articles/deleteArticle";
import type { createFavoriteArticleUseCase } from "../../core/use-cases/articles/favoriteArticle";
import type { createUnfavoriteArticleUseCase } from "../../core/use-cases/articles/unfavoriteArticle";
import { presentArticle } from "../presenters/articlePresenter";

type CreateArticleUseCase = ReturnType<typeof createCreateArticleUseCase>;
type GetArticleUseCase = ReturnType<typeof createGetArticleUseCase>;
type ListArticlesUseCase = ReturnType<typeof createListArticlesUseCase>;
type GetArticleFeedUseCase = ReturnType<typeof createGetArticleFeedUseCase>;
type UpdateArticleUseCase = ReturnType<typeof createUpdateArticleUseCase>;
type DeleteArticleUseCase = ReturnType<typeof createDeleteArticleUseCase>;
type FavoriteArticleUseCase = ReturnType<typeof createFavoriteArticleUseCase>;
type UnfavoriteArticleUseCase = ReturnType<typeof createUnfavoriteArticleUseCase>;

function parseListQuery(query: ParsedQs) {
  const { tag, author, favorited, limit, offset } = query;
  return {
    tag: tag ? (tag as string) : undefined,
    author: author ? (author as string) : undefined,
    favorited: favorited ? (favorited as string) : undefined,
    limit: limit ? parseInt(limit as string) : undefined,
    offset: offset ? parseInt(offset as string) : undefined,
  };
}

function parsePaginationQuery(query: ParsedQs) {
  const { limit, offset } = query;
  return {
    limit: limit ? parseInt(limit as string) : undefined,
    offset: offset ? parseInt(offset as string) : undefined,
  };
}

export function makeArticlesCreate(createArticle: CreateArticleUseCase) {
  return async function articlesCreate(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { title, description, body, tagList = [] } = req.body.article;
    const username = req.auth?.user?.username;
    try {
      const result = await createArticle(title, description, body, tagList, username);
      if (result.status === "unauthorized") return res.sendStatus(401);
      return res.status(201).json({ article: presentArticle(result.article, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeArticlesGet(getArticle: GetArticleUseCase) {
  return async function articlesGet(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { slug } = req.params;
    const username = req.auth?.user?.username;
    try {
      const result = await getArticle(slug, username);
      if (result.status === "not_found") return res.sendStatus(404);
      return res.json({ article: presentArticle(result.article, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeArticlesList(listArticles: ListArticlesUseCase) {
  return async function articlesList(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const options = parseListQuery(req.query);
    const username = req.auth?.user?.username;
    try {
      const { articles, count, currentUser } = await listArticles(options, username);
      return res.json({
        articles: articles.map((a) => presentArticle(a, currentUser)),
        articlesCount: count,
      });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeArticlesFeed(getArticleFeed: GetArticleFeedUseCase) {
  return async function articlesFeed(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { limit, offset } = parsePaginationQuery(req.query);
    const username = req.auth?.user?.username;
    try {
      const result = await getArticleFeed(username, limit, offset);
      if (result.status === "unauthorized") return res.sendStatus(401);
      return res.json({
        articles: result.articles.map((a) => presentArticle(a, result.currentUser)),
        articlesCount: result.count,
      });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeArticlesUpdate(updateArticle: UpdateArticleUseCase) {
  return async function articlesUpdate(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { slug } = req.params;
    const { title, description, body } = req.body.article;
    const username = req.auth?.user?.username;
    try {
      const result = await updateArticle(slug, { title, description, body }, username);
      if (result.status === "unauthorized") return res.sendStatus(401);
      if (result.status === "not_found") return res.sendStatus(404);
      if (result.status === "forbidden") return res.sendStatus(403);
      return res.json({ article: presentArticle(result.article, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeArticlesDelete(deleteArticle: DeleteArticleUseCase) {
  return async function articlesDelete(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { slug } = req.params;
    const username = req.auth?.user?.username;
    try {
      const result = await deleteArticle(slug, username);
      if (result.status === "unauthorized") return res.sendStatus(401);
      if (result.status === "not_found") return res.sendStatus(404);
      if (result.status === "forbidden") return res.sendStatus(403);
      return res.json({ article: presentArticle(result.article, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeArticlesFavorite(favoriteArticle: FavoriteArticleUseCase) {
  return async function articlesFavorite(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { slug } = req.params;
    const username = req.auth?.user?.username;
    try {
      const result = await favoriteArticle(slug, username);
      if (result.status === "unauthorized") return res.sendStatus(401);
      if (result.status === "not_found") return res.sendStatus(404);
      return res.json({ article: presentArticle(result.article, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeArticlesUnfavorite(unfavoriteArticle: UnfavoriteArticleUseCase) {
  return async function articlesUnfavorite(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { slug } = req.params;
    const username = req.auth?.user?.username;
    try {
      const result = await unfavoriteArticle(slug, username);
      if (result.status === "unauthorized") return res.sendStatus(401);
      if (result.status === "not_found") return res.sendStatus(404);
      return res.json({ article: presentArticle(result.article, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}
