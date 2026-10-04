import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { CreateArticleUseCase } from '../../core/use-cases/CreateArticleUseCase';

export function createCreateArticleController(createArticleUseCase: CreateArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, description, body, tagList } = req.body.article;
      const authorUsername = req.auth?.user?.username;

      const article = await createArticleUseCase.execute(title, description, body, authorUsername, tagList);

      return res.status(201).json({ article });
    } catch (error) {
      next(error);
    }
  };
}
