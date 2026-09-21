import { Router } from "express";
import type { RequestHandler } from "express";

interface ArticlesRouterDeps {
  authenticate: RequestHandler;
  optionalAuthenticate: RequestHandler;
  articlesListValidator: RequestHandler;
  articlesFeedValidator: RequestHandler;
  articlesCreateValidator: RequestHandler;
  articlesUpdateValidator: RequestHandler;
  commentCreateValidator: RequestHandler;
  articlesList: RequestHandler;
  articlesFeed: RequestHandler;
  articlesGet: RequestHandler;
  articlesCreate: RequestHandler;
  articlesUpdate: RequestHandler;
  articlesDelete: RequestHandler;
  createComment: RequestHandler;
  getComments: RequestHandler;
  deleteComment: RequestHandler;
  articlesFavorite: RequestHandler;
  articlesUnfavorite: RequestHandler;
}

export function createArticlesRouter(deps: ArticlesRouterDeps): Router {
  const router = Router();

  router.get(
    "/",
    deps.optionalAuthenticate,
    deps.articlesListValidator,
    deps.articlesList
  );
  router.get(
    "/feed",
    deps.authenticate,
    deps.articlesFeedValidator,
    deps.articlesFeed
  );
  router.get("/:slug", deps.optionalAuthenticate, deps.articlesGet);
  router.post(
    "/",
    deps.authenticate,
    deps.articlesCreateValidator,
    deps.articlesCreate
  );
  router.put(
    "/:slug",
    deps.authenticate,
    deps.articlesUpdateValidator,
    deps.articlesUpdate
  );
  router.delete("/:slug", deps.authenticate, deps.articlesDelete);
  router.post(
    "/:slug/comments",
    deps.authenticate,
    deps.commentCreateValidator,
    deps.createComment
  );
  router.get("/:slug/comments", deps.optionalAuthenticate, deps.getComments);
  router.delete(
    "/:slug/comments/:id([0-9]+)",
    deps.authenticate,
    deps.deleteComment
  );
  router.post("/:slug/favorite", deps.authenticate, deps.articlesFavorite);
  router.delete("/:slug/favorite", deps.authenticate, deps.articlesUnfavorite);

  return router;
}
