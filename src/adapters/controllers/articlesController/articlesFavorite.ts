import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { FavoriteArticleUseCase } from "../../../core/use-cases/articles/favoriteArticle";
import { articlePresenter } from "../../presenters/articlePresenter";

export function makeArticlesFavorite(useCase: FavoriteArticleUseCase) {
  return async function articlesFavorite(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const slug = req.params.slug;
    const username = req.auth?.user?.username;
    try {
      const result = await useCase.execute(username, slug);
      if (!result) return res.sendStatus(404);
      return res.json({
        article: articlePresenter(result.article, result.currentUser),
      });
    } catch (error) {
      return next(error);
    }
  };
}
