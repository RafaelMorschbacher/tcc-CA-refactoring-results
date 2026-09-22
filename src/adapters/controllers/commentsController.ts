import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import {
  CreateComment,
  DeleteComment,
  GetComments,
} from "../../core/use-cases/comments/manageComments";
import commentViewer from "../presenters/commentViewer";

/** Builds the comment route handlers from injected use cases. */
export function makeCommentsController(deps: {
  createComment: CreateComment;
  getComments: GetComments;
  deleteComment: DeleteComment;
}) {
  return {
    async create(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { comment, currentUser } = await deps.createComment.execute(
          req.params.slug,
          username,
          req.body.comment.body
        );
        return res.status(201).json({ comment: commentViewer(comment, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async get(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { comments, currentUser } = await deps.getComments.execute(
          req.params.slug,
          username
        );
        return res.json({
          comments: comments.map((c) => commentViewer(c, currentUser)),
        });
      } catch (error) {
        return next(error);
      }
    },

    async remove(req: Request, res: Response, next: NextFunction) {
      const username = req.auth?.user?.username;
      try {
        const { comment, currentUser } = await deps.deleteComment.execute(
          req.params.slug,
          parseInt(req.params.id),
          username
        );
        return res.json({ comment: commentViewer(comment, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
