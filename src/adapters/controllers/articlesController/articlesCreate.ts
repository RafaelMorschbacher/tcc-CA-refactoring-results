import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { CreateArticleUseCase } from "../../../core/use-cases/articles/createArticle";
import { articlePresenter } from "../../presenters/articlePresenter";

export function makeArticlesCreate(useCase: CreateArticleUseCase) {
  return async function articlesCreate(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { title, description, body, tagList = [] } = req.body.article;
    const username = req.auth?.user?.username;
    try {
      const result = await useCase.execute(username, title, description, body, tagList);
      if (!result) return res.sendStatus(401);
      return res
        .status(201)
        .json({ article: articlePresenter(result.article, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}
