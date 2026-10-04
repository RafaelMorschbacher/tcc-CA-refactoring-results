import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { GetCommentsUseCase } from '../../core/use-cases/GetCommentsUseCase';

export function createGetCommentsController(getCommentsUseCase: GetCommentsUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;

      const comments = await getCommentsUseCase.execute(slug);

      return res.status(200).json({ comments });
    } catch (error) {
      next(error);
    }
  };
}
