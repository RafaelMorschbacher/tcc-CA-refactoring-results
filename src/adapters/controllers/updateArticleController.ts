import { NextFunction, Response } from 'express';
import { Request } from 'express-jwt';
import { UpdateArticleUseCase } from '../../core/use-cases/UpdateArticleUseCase';

export function createUpdateArticleController(updateArticleUseCase: UpdateArticleUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      const { title, description, body } = req.body.article;
      const authorUsername = req.auth?.user?.username;

      const article = await updateArticleUseCase.execute(slug, authorUsername, { title, description, body });

      return res.status(200).json({ article });
    } catch (error) {
      next(error);
    }
  };
}
