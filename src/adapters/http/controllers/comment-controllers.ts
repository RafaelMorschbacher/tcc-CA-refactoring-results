import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { CreateComment } from "../../../core/use-cases/comments/create-comment";
import { DeleteComment } from "../../../core/use-cases/comments/delete-comment";
import { GetComments } from "../../../core/use-cases/comments/get-comments";
import { commentView } from "../../presenters/comment-presenter";
import { respondWithError } from "../http-errors";

/**
 * Builds the controllers for the article comment routes from injected use cases.
 */
export function makeCommentControllers(deps: {
  createComment: CreateComment;
  getComments: GetComments;
  deleteComment: DeleteComment;
}) {
  return {
    async create(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { comment, viewer } = await deps.createComment.execute(
          req.auth?.user?.username,
          req.params.slug,
          req.body.comment.body
        );
        res.status(201).json({ comment: commentView(comment, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async list(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { comments, viewer } = await deps.getComments.execute(
          req.params.slug,
          req.auth?.user?.username
        );
        res.json({
          comments: comments.map((comment) =>
            commentView(comment, viewer ?? undefined)
          ),
        });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },

    async remove(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const { comment, viewer } = await deps.deleteComment.execute(
          req.auth?.user?.username,
          req.params.slug,
          parseInt(req.params.id)
        );
        res.json({ comment: commentView(comment, viewer) });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },
  };
}
