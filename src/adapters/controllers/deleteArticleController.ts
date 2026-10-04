import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { DeleteArticleUseCase } from '../../core/use-cases/DeleteArticleUseCase';

export function createDeleteArticleController(deleteArticleUseCase: DeleteArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      const authorUsername = req.auth?.user?.username;

      await deleteArticleUseCase.execute(slug, authorUsername);

      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
