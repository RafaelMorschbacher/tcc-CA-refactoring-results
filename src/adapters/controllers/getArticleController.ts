import { NextFunction, Request, Response } from 'express';
import { Request as JwtRequest } from 'express-jwt';
import { GetArticleUseCase } from '../../core/use-cases/GetArticleUseCase';
import articleViewer from '../presenters/articleViewer';
import { getPrismaClient } from '../../frameworks/database/prisma';

export function createGetArticleController(getArticleUseCase: GetArticleUseCase) {
  return async (req: JwtRequest, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      const username = req.auth?.user?.username;
      const prisma = getPrismaClient();

      const article = await getArticleUseCase.execute(slug);

      let currentUser = null;
      if (username) {
        currentUser = await prisma.user.findUnique({
          where: { username },
          include: { favorites: true },
        });
      }

      const view = articleViewer(article, currentUser || undefined);
      return res.status(200).json({ article: view });
    } catch (error) {
      next(error);
    }
  };
}
