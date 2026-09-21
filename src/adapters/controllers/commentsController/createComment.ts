import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { CreateCommentUseCase } from "../../../core/use-cases/comments/createComment";
import { commentPresenter } from "../../presenters/commentPresenter";

export function makeCreateComment(useCase: CreateCommentUseCase) {
  return async function createComment(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const slug = req.params.slug;
    const { body: commentBody } = req.body.comment;
    const username = req.auth?.user?.username;
    try {
      const result = await useCase.execute(username, slug, commentBody);
      if (!result) return res.sendStatus(401);
      return res
        .status(201)
        .json({ comment: commentPresenter(result.comment, result.currentUser) });
    } catch (error) {
      return next(error);
    }
  };
}
