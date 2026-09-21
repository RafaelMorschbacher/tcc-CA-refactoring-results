import { Router, RequestHandler } from "express";
import { authenticate, optionalAuthenticate } from "../middleware/auth/authenticator";
import articlesCreateValidator from "../middleware/validators/articlesCreateValidator";
import articlesFeedValidator from "../middleware/validators/articlesFeedValidator";
import articlesListValidator from "../middleware/validators/articlesListValidator";
import articlesUpdateValidator from "../middleware/validators/articlesUpdateValidator";
import commentCreateValidator from "../middleware/validators/commentCreateValidator";

interface ArticlesControllerHandlers {
  list: RequestHandler;
  feed: RequestHandler;
  get: RequestHandler;
  create: RequestHandler;
  update: RequestHandler;
  delete: RequestHandler;
  favorite: RequestHandler;
  unfavorite: RequestHandler;
}

interface CommentsControllerHandlers {
  get: RequestHandler;
  create: RequestHandler;
  delete: RequestHandler;
}

export function makeArticlesRouter(
  articles: ArticlesControllerHandlers,
  comments: CommentsControllerHandlers
): Router {
  const router = Router();

  router.get("/", optionalAuthenticate, articlesListValidator, articles.list);
  router.get("/feed", authenticate, articlesFeedValidator, articles.feed);
  router.get("/:slug", optionalAuthenticate, articles.get);
  router.post("/", authenticate, articlesCreateValidator, articles.create);
  router.put("/:slug", authenticate, articlesUpdateValidator, articles.update);
  router.delete("/:slug", authenticate, articles.delete);

  router.post("/:slug/comments", authenticate, commentCreateValidator, comments.create);
  router.get("/:slug/comments", optionalAuthenticate, comments.get);
  router.delete("/:slug/comments/:id([0-9]+)", authenticate, comments.delete);

  router.post("/:slug/favorite", authenticate, articles.favorite);
  router.delete("/:slug/favorite", authenticate, articles.unfavorite);

  return router;
}
