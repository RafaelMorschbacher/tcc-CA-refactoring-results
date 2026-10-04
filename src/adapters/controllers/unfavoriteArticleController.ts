import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { UnfavoriteArticleUseCase } from '../../core/use-cases/UnfavoriteArticleUseCase';

export function createUnfavoriteArticleController(unfavoriteArticleUseCase: UnfavoriteArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      const username = req.auth?.user?.username;

      const article = await unfavoriteArticleUseCase.execute(slug, username);

      return res.status(200).json({ article });
    } catch (error) {
      next(error);
    }
  };
}
