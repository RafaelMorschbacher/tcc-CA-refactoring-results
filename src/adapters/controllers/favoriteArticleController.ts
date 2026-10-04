import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { FavoriteArticleUseCase } from '../../core/use-cases/FavoriteArticleUseCase';

export function createFavoriteArticleController(favoriteArticleUseCase: FavoriteArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      const username = req.auth?.user?.username;

      const article = await favoriteArticleUseCase.execute(slug, username);

      return res.status(201).json({ article });
    } catch (error) {
      next(error);
    }
  };
}
