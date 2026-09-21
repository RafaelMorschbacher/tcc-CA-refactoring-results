import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { ParsedQs } from "qs";
import {
  ListArticles,
  GetArticleFeed,
  GetArticle,
  CreateArticle,
  UpdateArticle,
  DeleteArticle,
  FavoriteArticle,
  UnfavoriteArticle,
  ForbiddenError,
} from "../../core/use-cases/ArticleUseCases";
import { GetCurrentUser } from "../../core/use-cases/UserUseCases";
import { articlePresenter } from "../presenters/articlePresenter";

function parseListQuery(query: ParsedQs) {
  let { tag, author, favorited } = query;
  const { limit, offset } = query;
  tag = tag ? (tag as string) : undefined;
  author = author ? (author as string) : undefined;
  favorited = favorited ? (favorited as string) : undefined;
  const limitNumber = limit ? parseInt(limit as string) : undefined;
  const offsetNumber = offset ? parseInt(offset as string) : undefined;
  return { tag, author, favorited, limit: limitNumber, offset: offsetNumber };
}

function parsePaginationQuery(query: ParsedQs) {
  const { limit, offset } = query;
  return {
    limit: limit ? parseInt(limit as string) : undefined,
    offset: offset ? parseInt(offset as string) : undefined,
  };
}

export function makeArticlesController(
  listArticles: ListArticles,
  getArticleFeed: GetArticleFeed,
  getArticle: GetArticle,
  createArticle: CreateArticle,
  updateArticle: UpdateArticle,
  deleteArticle: DeleteArticle,
  favoriteArticle: FavoriteArticle,
  unfavoriteArticle: UnfavoriteArticle,
  getCurrentUser: GetCurrentUser
) {
  return {
    async list(req: Request, res: Response, next: NextFunction) {
      const filter = parseListQuery(req.query);
      const username = req.auth?.user?.username;
      try {
        const currentUser = username ? await getCurrentUser.execute(username) : null;
        const { articles, count } = await listArticles.execute(filter);
        return res.json({
          articles: articles.map((a) => articlePresenter(a, currentUser)),
          articlesCount: count,
        });
      } catch (error) {
        return next(error);
      }
    },

    async feed(req: Request, res: Response, next: NextFunction) {
      const { limit, offset } = parsePaginationQuery(req.query);
      const username = req.auth?.user?.username;
      try {
        const currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(401);
        const { articles, count } = await getArticleFeed.execute(currentUser, limit, offset);
        return res.json({
          articles: articles.map((a) => articlePresenter(a, currentUser)),
          articlesCount: count,
        });
      } catch (error) {
        return next(error);
      }
    },

    async get(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const username = req.auth?.user?.username;
      try {
        const currentUser = username ? await getCurrentUser.execute(username) : null;
        const article = await getArticle.execute(slug);
        if (!article) return res.sendStatus(404);
        return res.json({ article: articlePresenter(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async create(req: Request, res: Response, next: NextFunction) {
      const { title, description, body, tagList } = req.body.article;
      const username = req.auth?.user?.username;
      try {
        const currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(401);
        const article = await createArticle.execute(
          { title, description, body },
          tagList || [],
          currentUser.username
        );
        return res.status(201).json({ article: articlePresenter(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async update(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const { title, description, body } = req.body.article;
      const username = req.auth?.user?.username;
      try {
        const currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(401);
        const article = await updateArticle.execute(slug, currentUser.username, { title, description, body });
        if (!article) return res.sendStatus(404);
        return res.json({ article: articlePresenter(article, currentUser) });
      } catch (error) {
        if (error instanceof ForbiddenError) return res.sendStatus(403);
        return next(error);
      }
    },

    async delete(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const username = req.auth?.user?.username;
      try {
        const currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(401);
        const article = await deleteArticle.execute(slug, currentUser.username);
        if (!article) return res.sendStatus(404);
        return res.json({ article: articlePresenter(article, currentUser) });
      } catch (error) {
        if (error instanceof ForbiddenError) return res.sendStatus(403);
        return next(error);
      }
    },

    async favorite(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const username = req.auth?.user?.username;
      try {
        let currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(401);
        const article = await favoriteArticle.execute(currentUser.username, slug);
        if (!article) return res.sendStatus(404);
        currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(500);
        return res.json({ article: articlePresenter(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async unfavorite(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const username = req.auth?.user?.username;
      try {
        let currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(401);
        const article = await unfavoriteArticle.execute(currentUser.username, slug);
        if (!article) return res.sendStatus(404);
        currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(500);
        return res.json({ article: articlePresenter(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
