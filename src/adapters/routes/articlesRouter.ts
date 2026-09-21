import { Router } from "express";
import type { RequestHandler } from "express";

export function makeArticlesRouter(
  articlesList: RequestHandler,
  articlesFeed: RequestHandler,
  articlesGet: RequestHandler,
  articlesCreate: RequestHandler,
  articlesUpdate: RequestHandler,
  articlesDelete: RequestHandler,
  articlesFavorite: RequestHandler,
  articlesUnfavorite: RequestHandler,
  createComment: RequestHandler,
  getComments: RequestHandler,
  deleteComment: RequestHandler,
  authenticate: RequestHandler,
  optionalAuthenticate: RequestHandler,
  articlesListValidator: RequestHandler,
  articlesFeedValidator: RequestHandler,
  articlesCreateValidator: RequestHandler,
  articlesUpdateValidator: RequestHandler,
  commentCreateValidator: RequestHandler
) {
  const router = Router();

  router.get("/", optionalAuthenticate, articlesListValidator, articlesList);
  router.get("/feed", authenticate, articlesFeedValidator, articlesFeed);
  router.get("/:slug", optionalAuthenticate, articlesGet);
  router.post("/", authenticate, articlesCreateValidator, articlesCreate);
  router.put("/:slug", authenticate, articlesUpdateValidator, articlesUpdate);
  router.delete("/:slug", authenticate, articlesDelete);
  router.post("/:slug/comments", authenticate, commentCreateValidator, createComment);
  router.get("/:slug/comments", optionalAuthenticate, getComments);
  router.delete("/:slug/comments/:id([0-9]+)", authenticate, deleteComment);
  router.post("/:slug/favorite", authenticate, articlesFavorite);
  router.delete("/:slug/favorite", authenticate, articlesUnfavorite);

  return router;
}
