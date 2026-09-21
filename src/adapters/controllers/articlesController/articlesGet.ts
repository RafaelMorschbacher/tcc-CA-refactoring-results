import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { GetArticleUseCase } from "../../../core/use-cases/articles/getArticle";
import { articlePresenter } from "../../presenters/articlePresenter";

export function makeArticlesGet(useCase: GetArticleUseCase) {
  return async function articlesGet(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const slug = req.params.slug;
    const username = req.auth?.user?.username;
    try {
      const result = await useCase.execute(slug, username);
      if (!result) return res.sendStatus(404);
      return res
        .status(200)
        .json({ article: articlePresenter(result.article, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}
