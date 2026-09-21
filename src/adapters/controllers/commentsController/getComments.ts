import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { GetCommentsUseCase } from "../../../core/use-cases/comments/getComments";
import { commentPresenter } from "../../presenters/commentPresenter";

export function makeGetComments(useCase: GetCommentsUseCase) {
  return async function getComments(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const slug = req.params.slug;
    const username = req.auth?.user?.username;
    try {
      const { comments, currentUser } = await useCase.execute(slug, username);
      return res.json({
        comments: comments.map((c) => commentPresenter(c, currentUser)),
      });
    } catch (error) {
      return next(error);
    }
  };
}
