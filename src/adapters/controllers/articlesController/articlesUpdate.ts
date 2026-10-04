import { NextFunction, Response } from "express";
import { Request } from "express-jwt";
import articleGetPrisma from "../../utils/db/article/articleGetPrisma";
import articleUpdatePrisma from "../../utils/db/article/articleUpdatePrisma";
import userGetPrisma from "../../utils/db/user/userGetPrisma";
import articleViewer from "../../presenters/articleViewer";

export default async function articlesUpdate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const slug = req.params.slug;
  const { title, description, body } = req.body.article;
  const userName = req.auth?.user?.username;

  try {
    const currentUser = await userGetPrisma(userName);
    if (!currentUser) return res.sendStatus(401);

    const existingArticle = await articleGetPrisma(slug);
    if (!existingArticle) return res.sendStatus(404);
    if (existingArticle.authorUsername !== currentUser.username)
      return res.sendStatus(403);

    const article = await articleUpdatePrisma(slug, { title, description, body });
    const articleView = articleViewer(article, currentUser);
    return res.status(200).json({ article: articleView });
  } catch (error) {
    return next(error);
  }
}
