import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { ListArticlesUseCase } from '../../core/use-cases/ListArticlesUseCase';

export function createListArticlesController(listArticlesUseCase: ListArticlesUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { tag, author, favorited, limit = 20, offset = 0 } = req.query;

      const result = await listArticlesUseCase.execute({
        tag: tag as string | undefined,
        authorUsername: author as string | undefined,
        favorited: favorited as string | undefined,
        limit: parseInt(limit as string) || 20,
        offset: parseInt(offset as string) || 0,
      });

      return res.status(200).json({ articles: result.articles, articlesCount: result.count });
    } catch (error) {
      next(error);
    }
  };
}
