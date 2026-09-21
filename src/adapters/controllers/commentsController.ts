import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { createCreateCommentUseCase } from "../../core/use-cases/comments/createComment";
import type { createGetCommentsUseCase } from "../../core/use-cases/comments/getComments";
import type { createDeleteCommentUseCase } from "../../core/use-cases/comments/deleteComment";
import { presentComment } from "../presenters/commentPresenter";

type CreateCommentUseCase = ReturnType<typeof createCreateCommentUseCase>;
type GetCommentsUseCase = ReturnType<typeof createGetCommentsUseCase>;
type DeleteCommentUseCase = ReturnType<typeof createDeleteCommentUseCase>;

export function makeCreateComment(createComment: CreateCommentUseCase) {
  return async function createCommentHandler(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { slug } = req.params;
    const { body: commentBody } = req.body.comment;
    const username = req.auth?.user?.username;
    try {
      const result = await createComment(slug, commentBody, username);
      if (result.status === "unauthorized") return res.sendStatus(401);
      return res.status(201).json({
        comment: presentComment(result.comment, username),
      });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeGetComments(getComments: GetCommentsUseCase) {
  return async function getCommentsHandler(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { slug } = req.params;
    const username = req.auth?.user?.username;
    try {
      const { comments } = await getComments(slug, username);
      return res.json({
        comments: comments.map((c) => presentComment(c, username)),
      });
    } catch (error) {
      return next(error);
    }
  };
}

export function makeDeleteComment(deleteComment: DeleteCommentUseCase) {
  return async function deleteCommentHandler(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { slug } = req.params;
    const id = parseInt(req.params.id);
    const username = req.auth?.user?.username;
    try {
      const result = await deleteComment(slug, id, username);
      if (result.status === "unauthorized") return res.sendStatus(401);
      return res.json({
        comment: presentComment(result.comment, username),
      });
    } catch (error) {
      return next(error);
    }
  };
}
