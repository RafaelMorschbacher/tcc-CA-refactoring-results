import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { CreateCommentUseCase } from '../../core/use-cases/CreateCommentUseCase';

export function createCreateCommentController(createCommentUseCase: CreateCommentUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      const { body } = req.body.comment;
      const authorUsername = req.auth?.user?.username;

      const comment = await createCommentUseCase.execute(slug, body, authorUsername);

      return res.status(201).json({ comment });
    } catch (error) {
      next(error);
    }
  };
}
