import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { DeleteCommentUseCase } from "../../../core/use-cases/comments/deleteComment";
import { commentPresenter } from "../../presenters/commentPresenter";

export function makeDeleteComment(useCase: DeleteCommentUseCase) {
  return async function deleteComment(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const slug = req.params.slug;
    const id = parseInt(req.params.id);
    const username = req.auth?.user?.username;
    try {
      const result = await useCase.execute(username, slug, id);
      if (!result) return res.sendStatus(401);
      return res.json({
        comment: commentPresenter(result.comment, result.currentUser),
      });
    } catch (error) {
      return next(error);
    }
  };
}
