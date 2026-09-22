import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { ParsedQs } from "qs";
import {
  CreateArticle,
  DeleteArticle,
  FavoriteArticle,
  FeedArticles,
  GetArticle,
  ListArticles,
  UnfavoriteArticle,
  UpdateArticle,
} from "../../core/use-cases/articles/manageArticles";
import articleViewer from "../presenters/articleViewer";

function parsePagination(query: ParsedQs) {
  const { limit, offset } = query;
  return {
    limit: limit ? parseInt(limit as string) : undefined,
    offset: offset ? parseInt(offset as string) : undefined,
  };
}

function parseListQuery(query: ParsedQs) {
  const { tag, author, favorited } = query;
  return {
    tag: tag ? (tag as string) : undefined,
    author: author ? (author as string) : undefined,
    favorited: favorited ? (favorited as string) : undefined,
    ...parsePagination(query),
  };
}

/** Builds the article route handlers from injected use cases. */
export function makeArticlesController(deps: {
  createArticle: CreateArticle;
  getArticle: GetArticle;
  listArticles: ListArticles;
  feedArticles: FeedArticles;
  updateArticle: UpdateArticle;
  deleteArticle: DeleteArticle;
  favoriteArticle: FavoriteArticle;
  unfavoriteArticle: UnfavoriteArticle;
}) {
  return {
    async create(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.createArticle.execute(
          username,
          req.body.article
        );
        return res.status(201).json({ article: articleViewer(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async get(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.getArticle.execute(
          req.params.slug,
          username
        );
        return res.status(200).json({ article: articleViewer(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async list(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { articles, count, currentUser } = await deps.listArticles.execute(
          parseListQuery(req.query),
          username
        );
        return res.json({
          articles: articles.map((a) => articleViewer(a, currentUser)),
          articlesCount: count,
        });
      } catch (error) {
        return next(error);
      }
    },

    async feed(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { articles, count, currentUser } = await deps.feedArticles.execute(
          username,
          parsePagination(req.query)
        );
        return res.json({
          articles: articles.map((a) => articleViewer(a, currentUser)),
          articlesCount: count,
        });
      } catch (error) {
        return next(error);
      }
    },

    async update(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.updateArticle.execute(
          req.params.slug,
          username,
          req.body.article
        );
        return res.status(200).json({ article: articleViewer(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async remove(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.deleteArticle.execute(
          req.params.slug,
          username
        );
        return res.status(200).json({ article: articleViewer(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async favorite(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.favoriteArticle.execute(
          req.params.slug,
          username
        );
        return res.json({ article: articleViewer(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async unfavorite(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.unfavoriteArticle.execute(
          req.params.slug,
          username
        );
        return res.json({ article: articleViewer(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
