import { Request, Response, NextFunction } from "express";
import { CreateCommentUseCase, GetCommentsUseCase, DeleteCommentUseCase } from "../../core/use-cases";
import { presentComment } from "../presenters";

export function createCreateCommentController(createCommentUseCase: CreateCommentUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authorUsername = (req as any).auth?.user?.username;
      if (!authorUsername) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { slug } = req.params;
      const { body } = req.body.comment;
      const comment = await createCommentUseCase.execute(body, authorUsername, slug);
      res.status(201).json({ comment: presentComment(comment) });
    } catch (error) {
      next(error);
    }
  };
}

export function createGetCommentsController(getCommentsUseCase: GetCommentsUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      const viewerUsername = (req as any).auth?.user?.username;
      const comments = await getCommentsUseCase.execute(slug, viewerUsername);
      res.status(200).json({ comments: comments.map((c) => presentComment(c)) });
    } catch (error) {
      next(error);
    }
  };
}

export function createDeleteCommentController(deleteCommentUseCase: DeleteCommentUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authorUsername = (req as any).auth?.user?.username;
      if (!authorUsername) return res.status(401).json({ errors: { body: ["Not authenticated"] } });

      const { id } = req.params;
      const comment = await deleteCommentUseCase.execute(parseInt(id), authorUsername);
      res.status(200).json({ comment: presentComment(comment) });
    } catch (error) {
      next(error);
    }
  };
}
