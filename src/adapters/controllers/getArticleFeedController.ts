import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { GetArticleFeedUseCase } from '../../core/use-cases/GetArticleFeedUseCase';

export function createGetArticleFeedController(getArticleFeedUseCase: GetArticleFeedUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit = 20, offset = 0 } = req.query;
      const username = req.auth?.user?.username;

      const result = await getArticleFeedUseCase.execute(
        username,
        parseInt(limit as string) || 20,
        parseInt(offset as string) || 0,
      );

      return res.status(200).json({ articles: result.articles, articlesCount: result.count });
    } catch (error) {
      next(error);
    }
  };
}
