import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import CreateComment from "../../../core/use-cases/comment/CreateComment";
import DeleteComment from "../../../core/use-cases/comment/DeleteComment";
import GetComments from "../../../core/use-cases/comment/GetComments";
import commentView from "../presenters/commentView";

export interface CommentsControllerDeps {
  createComment: CreateComment;
  getComments: GetComments;
  deleteComment: DeleteComment;
}

/** HTTP controller for the `/api/articles/:slug/comments` endpoints. */
export default function makeCommentsController(deps: CommentsControllerDeps) {
  return {
    async create(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const { body } = req.body.comment;
      const currentUsername = req.auth?.user?.username;
      try {
        const { comment, currentUser } = await deps.createComment.execute(
          slug,
          body,
          currentUsername
        );
        return res
          .status(201)
          .json({ comment: commentView(comment, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async get(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const currentUsername = req.auth?.user?.username;
      try {
        const { comments, currentUser } = await deps.getComments.execute(
          slug,
          currentUsername
        );
        return res.json({
          comments: comments.map((comment) =>
            commentView(comment, currentUser ?? undefined)
          ),
        });
      } catch (error) {
        return next(error);
      }
    },

    async delete(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const id = parseInt(req.params.id);
      const currentUsername = req.auth?.user?.username;
      try {
        const { comment, currentUser } = await deps.deleteComment.execute(
          slug,
          id,
          currentUsername
        );
        return res.json({ comment: commentView(comment, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
