import type { NextFunction, Response } from "express";
import type { Request } from "express-jwt";
import type { ParsedQs } from "qs";
import type { FeedArticlesUseCase } from "../../../core/use-cases/articles/feedArticles";
import { articlePresenter } from "../../presenters/articlePresenter";

function parseQuery(query: ParsedQs) {
  const { limit, offset } = query;
  return {
    limit: limit ? parseInt(String(limit)) : undefined,
    offset: offset ? parseInt(String(offset)) : undefined,
  };
}

export function makeArticlesFeed(useCase: FeedArticlesUseCase) {
  return async function articlesFeed(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    const { limit, offset } = parseQuery(req.query);
    const username = req.auth?.user?.username;
    try {
      const result = await useCase.execute(username, limit, offset);
      if (!result) return res.sendStatus(401);
      return res.json({
        articles: result.articles.map((a) =>
          articlePresenter(a, result.currentUser)
        ),
        articlesCount: result.count,
      });
    } catch (error) {
      return next(error);
    }
  };
}
