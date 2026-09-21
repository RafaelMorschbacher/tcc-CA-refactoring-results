import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import { GetComments, AddComment, DeleteComment } from "../../core/use-cases/CommentUseCases";
import { GetCurrentUser } from "../../core/use-cases/UserUseCases";
import { commentPresenter } from "../presenters/commentPresenter";

export function makeCommentsController(
  getComments: GetComments,
  addComment: AddComment,
  deleteComment: DeleteComment,
  getCurrentUser: GetCurrentUser
) {
  return {
    async get(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const username = req.auth?.user?.username;
      try {
        const currentUser = username ? await getCurrentUser.execute(username) : null;
        const comments = await getComments.execute(slug, currentUser?.username);
        return res.json({ comments: comments.map((c) => commentPresenter(c, currentUser)) });
      } catch (error) {
        return next(error);
      }
    },

    async create(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const { body: content } = req.body.comment;
      const username = req.auth?.user?.username;
      try {
        const currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(401);
        const comment = await addComment.execute(slug, content, currentUser.username);
        return res.status(201).json({ comment: commentPresenter(comment, currentUser) });
      } catch (error) {
        return next(error);
      }
    },

    async delete(req: Request, res: Response, next: NextFunction) {
      const slug = req.params.slug;
      const id = parseInt(req.params.id);
      const username = req.auth?.user?.username;
      try {
        const currentUser = await getCurrentUser.execute(username);
        if (!currentUser) return res.sendStatus(401);
        const comment = await deleteComment.execute(slug, id, currentUser.username);
        return res.json({ comment: commentPresenter(comment, currentUser) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
