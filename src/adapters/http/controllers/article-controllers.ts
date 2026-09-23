import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { ParsedQs } from "qs";
import { CreateArticle } from "../../../core/use-cases/articles/create-article";
import { DeleteArticle } from "../../../core/use-cases/articles/delete-article";
import { FavoriteArticle } from "../../../core/use-cases/articles/favorite-article";
import { FeedArticles } from "../../../core/use-cases/articles/feed-articles";
import { GetArticle } from "../../../core/use-cases/articles/get-article";
import { ListArticles } from "../../../core/use-cases/articles/list-articles";
import { UnfavoriteArticle } from "../../../core/use-cases/articles/unfavorite-article";
import { UpdateArticle } from "../../../core/use-cases/articles/update-article";
import { articleView } from "../../presenters/article-presenter";
import { respondWithError } from "../http-errors";

function toNumber(value: ParsedQs[string]): number | undefined {
  return value ? parseInt(value as string) : undefined;
}

function toStringParam(value: ParsedQs[string]): string | undefined {
  return value ? (value as string) : undefined;
}

/**
 * Builds the controllers for the `/api/articles` routes from injected use cases.
 */
export function makeArticleControllers(deps: {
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
    async create(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { article, viewer } = await deps.createArticle.execute(
          req.auth?.user?.username,
          req.body.article
        );
        res.status(201).json({ article: articleView(article, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async get(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { article, viewer } = await deps.getArticle.execute(
          req.params.slug,
          req.auth?.user?.username
        );
        res.status(200).json({ article: articleView(article, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async list(req: Request, res: Response, next: NextFunction): Promise<void> {
      const { tag, author, favorited, limit, offset } = req.query;
      try {
        const result = await deps.listArticles.execute(
          {
            tag: toStringParam(tag),
            author: toStringParam(author),
            favorited: toStringParam(favorited),
            limit: toNumber(limit),
            offset: toNumber(offset),
          },
          req.auth?.user?.username
        );
        res.json({
          articles: result.articles.map((article) =>
            articleView(article, result.viewer)
          ),
          articlesCount: result.count,
        });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async feed(req: Request, res: Response, next: NextFunction): Promise<void> {
      const { limit, offset } = req.query;
      try {
        const result = await deps.feedArticles.execute(
          req.auth?.user?.username,
          toNumber(limit),
          toNumber(offset)
        );
        res.json({
          articles: result.articles.map((article) =>
            articleView(article, result.viewer)
          ),
          articlesCount: result.count,
        });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async update(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      const { title, description, body } = req.body.article;
      try {
        const { article, viewer } = await deps.updateArticle.execute(
          req.auth?.user?.username,
          req.params.slug,
          { title, description, body }
        );
        res.status(200).json({ article: articleView(article, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async remove(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { article, viewer } = await deps.deleteArticle.execute(
          req.auth?.user?.username,
          req.params.slug
        );
        res.status(200).json({ article: articleView(article, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async favorite(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { article, viewer } = await deps.favoriteArticle.execute(
          req.auth?.user?.username,
          req.params.slug
        );
        res.json({ article: articleView(article, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async unfavorite(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { article, viewer } = await deps.unfavoriteArticle.execute(
          req.auth?.user?.username,
          req.params.slug
        );
        res.json({ article: articleView(article, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },
  };
}
