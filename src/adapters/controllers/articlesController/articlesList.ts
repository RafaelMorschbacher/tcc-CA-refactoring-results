import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { ParsedQs } from "qs";
import type { ListArticlesUseCase } from "../../../core/use-cases/articles/listArticles";
import { articlePresenter } from "../../presenters/articlePresenter";

function parseQuery(query: ParsedQs) {
  const { tag, author, favorited, limit, offset } = query;
  return {
    tag: tag ? String(tag) : undefined,
    authorUsername: author ? String(author) : undefined,
    favoritedBy: favorited ? String(favorited) : undefined,
    limit: limit ? parseInt(String(limit)) : undefined,
    offset: offset ? parseInt(String(offset)) : undefined,
  };
}

export function makeArticlesList(useCase: ListArticlesUseCase) {
  return async function articlesList(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const filter = parseQuery(req.query);
    const username = req.auth?.user?.username;
    try {
      const { articles, count, currentUser } = await useCase.execute(
        filter,
        username
      );
      return res.json({
        articles: articles.map((a) => articlePresenter(a, currentUser)),
        articlesCount: count,
      });
    } catch (error) {
      return next(error);
    }
  };
}
