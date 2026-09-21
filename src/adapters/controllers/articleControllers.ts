import { Request, Response, NextFunction } from "express";
import {
  CreateArticleUseCase,
  GetArticleUseCase,
  ListArticlesUseCase,
  GetArticleFeedUseCase,
  UpdateArticleUseCase,
  DeleteArticleUseCase,
  FavoriteArticleUseCase,
  UnfavoriteArticleUseCase,
} from "../../core/use-cases";
import { presentArticle } from "../presenters";

export function createCreateArticleController(createArticleUseCase: CreateArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authorUsername = (req as any).auth?.user?.username;
      if (!authorUsername) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { title, description, body, tagList } = req.body.article;
      const article = await createArticleUseCase.execute(title, description, body, authorUsername, tagList);
      res.status(201).json({ article: presentArticle(article, authorUsername) });
    } catch (error) {
      next(error);
    }
  };
}

export function createGetArticleController(getArticleUseCase: GetArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      const viewerUsername = (req as any).auth?.user?.username;
      const article = await getArticleUseCase.execute(slug, viewerUsername);
      res.status(200).json({ article: presentArticle(article, viewerUsername) });
    } catch (error) {
      next(error);
    }
  };
}

export function createListArticlesController(listArticlesUseCase: ListArticlesUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { tag, author, favorited, limit = 20, offset = 0 } = req.query;
      const viewerUsername = (req as any).auth?.user?.username;
      const result = await listArticlesUseCase.execute(
        parseInt(limit as string),
        parseInt(offset as string),
        tag as string,
        author as string,
        favorited as string,
        viewerUsername
      );
      res.status(200).json({
        articles: result.articles.map((a) => presentArticle(a, viewerUsername)),
        articlesCount: result.articlesCount,
      });
    } catch (error) {
      next(error);
    }
  };
}

export function createGetArticleFeedController(getArticleFeedUseCase: GetArticleFeedUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const viewerUsername = (req as any).auth?.user?.username;
      if (!viewerUsername) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { limit = 20, offset = 0 } = req.query;
      const result = await getArticleFeedUseCase.execute(
        parseInt(limit as string),
        parseInt(offset as string),
        viewerUsername
      );
      res.status(200).json({
        articles: result.articles.map((a) => presentArticle(a, viewerUsername)),
        articlesCount: result.articlesCount,
      });
    } catch (error) {
      next(error);
    }
  };
}

export function createUpdateArticleController(updateArticleUseCase: UpdateArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authorUsername = (req as any).auth?.user?.username;
      if (!authorUsername) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { slug } = req.params;
      const { title, description, body } = req.body.article;
      const article = await updateArticleUseCase.execute(slug, authorUsername, title, description, body);
      res.status(200).json({ article: presentArticle(article, authorUsername) });
    } catch (error) {
      next(error);
    }
  };
}

export function createDeleteArticleController(deleteArticleUseCase: DeleteArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authorUsername = (req as any).auth?.user?.username;
      if (!authorUsername) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { slug } = req.params;
      const article = await deleteArticleUseCase.execute(slug, authorUsername);
      res.status(200).json({ article: presentArticle(article, authorUsername) });
    } catch (error) {
      next(error);
    }
  };
}

export function createFavoriteArticleController(favoriteArticleUseCase: FavoriteArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const username = (req as any).auth?.user?.username;
      if (!username) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { slug } = req.params;
      const article = await favoriteArticleUseCase.execute(slug, username);
      res.status(200).json({ article: presentArticle(article, username) });
    } catch (error) {
      next(error);
    }
  };
}

export function createUnfavoriteArticleController(unfavoriteArticleUseCase: UnfavoriteArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const username = (req as any).auth?.user?.username;
      if (!username) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { slug } = req.params;
      const article = await unfavoriteArticleUseCase.execute(slug, username);
      res.status(200).json({ article: presentArticle(article, username) });
    } catch (error) {
      next(error);
    }
  };
}
