import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { ParsedQs } from "qs";
import CreateArticle from "../../../core/use-cases/article/CreateArticle";
import DeleteArticle from "../../../core/use-cases/article/DeleteArticle";
import FavoriteArticle from "../../../core/use-cases/article/FavoriteArticle";
import FeedArticles from "../../../core/use-cases/article/FeedArticles";
import GetArticle from "../../../core/use-cases/article/GetArticle";
import ListArticles from "../../../core/use-cases/article/ListArticles";
import UnfavoriteArticle from "../../../core/use-cases/article/UnfavoriteArticle";
import UpdateArticle from "../../../core/use-cases/article/UpdateArticle";
import articleView from "../presenters/articleView";

export interface ArticlesControllerDeps {
  createArticle: CreateArticle;
  getArticle: GetArticle;
  listArticles: ListArticles;
  feedArticles: FeedArticles;
  updateArticle: UpdateArticle;
  deleteArticle: DeleteArticle;
  favoriteArticle: FavoriteArticle;
  unfavoriteArticle: UnfavoriteArticle;
}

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

function parseFeedQuery(query: ParsedQs) {
  const { limit, offset } = query;
  return {
    limit: limit ? parseInt(limit as string) : undefined,
    offset: offset ? parseInt(offset as string) : undefined,
  };
}

/** HTTP controller for the `/api/articles` endpoints. */
export default function makeArticlesController(deps: ArticlesControllerDeps) {
  return {
    async create(req: Request, res: Response, next: NextFunction) {
      const { title, description, body, tagList } = req.body.article;
      const currentUsername = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.createArticle.execute(
          currentUsername,
          { title, description, body, tagList }
        );
        return res
          .status(201)
          .json({ article: articleView(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async get(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const currentUsername = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.getArticle.execute(
          slug,
          currentUsername
        );
        return res
          .status(200)
          .json({ article: articleView(article, currentUser ?? undefined) });
      } catch (error) {
        return next(error);
      }
    },

    async list(req: Request, res: Response, next: NextFunction) {
      const filters = parseListQuery(req.query);
      const currentUsername = req.auth?.user?.username;
      try {
        const { articles, count, currentUser } =
          await deps.listArticles.execute(currentUsername, filters);
        return res.json({
          articles: articles.map((article) =>
            articleView(article, currentUser ?? undefined)
          ),
          articlesCount: count,
        });
      } catch (error) {
        return next(error);
      }
    },

    async feed(req: Request, res: Response, next: NextFunction) {
      const { limit, offset } = parseFeedQuery(req.query);
      const currentUsername = req.auth?.user?.username;
      try {
        const { articles, count, currentUser } =
          await deps.feedArticles.execute(currentUsername, { limit, offset });
        return res.json({
          articles: articles.map((article) =>
            articleView(article, currentUser ?? undefined)
          ),
          articlesCount: count,
        });
      } catch (error) {
        return next(error);
      }
    },

    async update(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const { title, description, body } = req.body.article;
      const currentUsername = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.updateArticle.execute(
          slug,
          currentUsername,
          { title, description, body }
        );
        return res
          .status(200)
          .json({ article: articleView(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async delete(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const currentUsername = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.deleteArticle.execute(
          slug,
          currentUsername
        );
        return res
          .status(200)
          .json({ article: articleView(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async favorite(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const currentUsername = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.favoriteArticle.execute(
          slug,
          currentUsername
        );
        return res.json({ article: articleView(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async unfavorite(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const currentUsername = req.auth?.user?.username;
      try {
        const { article, currentUser } = await deps.unfavoriteArticle.execute(
          slug,
          currentUsername
        );
        return res.json({ article: articleView(article, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
