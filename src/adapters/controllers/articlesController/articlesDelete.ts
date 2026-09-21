import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { DeleteArticleUseCase } from "../../../core/use-cases/articles/deleteArticle";
import { articlePresenter } from "../../presenters/articlePresenter";

export function makeArticlesDelete(useCase: DeleteArticleUseCase) {
  return async function articlesDelete(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const slug = req.params.slug;
    const username = req.auth?.user?.username;
    try {
      const result = await useCase.execute(username, slug);
      if (result === "unauthorized") return res.sendStatus(401);
      if (result === "not_found") return res.sendStatus(404);
      if (result === "forbidden") return res.sendStatus(403);
      return res.status(200).json({
        article: articlePresenter(result.article, result.currentUser),
      });
    } catch (error) {
      return next(error);
    }
  };
}
