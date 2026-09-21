import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { UnfavoriteArticleUseCase } from "../../../core/use-cases/articles/unfavoriteArticle";
import { articlePresenter } from "../../presenters/articlePresenter";

export function makeArticlesUnfavorite(useCase: UnfavoriteArticleUseCase) {
  return async function articlesUnfavorite(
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
