import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { DeleteCommentUseCase } from '../../core/use-cases/DeleteCommentUseCase';

export function createDeleteCommentController(deleteCommentUseCase: DeleteCommentUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const authorUsername = req.auth?.user?.username;

      await deleteCommentUseCase.execute(parseInt(id), authorUsername);

      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
