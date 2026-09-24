import { Router } from "express";
import makeArticlesController from "../controllers/articlesController";
import makeCommentsController from "../controllers/commentsController";
import { commentCreateValidator } from "../middleware/validators/commentValidators";
import {
  articlesCreateValidator,
  articlesFeedValidator,
  articlesListValidator,
  articlesUpdateValidator,
} from "../middleware/validators/articleValidators";
import { AuthMiddleware } from "./AuthMiddleware";

/** Builds the router for the `/api/articles` endpoints, including comments. */
export default function makeArticlesRouter(
  articles: ReturnType<typeof makeArticlesController>,
  comments: ReturnType<typeof makeCommentsController>,
  auth: AuthMiddleware
) {
  const router = Router();

  router.get(
    "/",
    auth.optionalAuthenticate,
    articlesListValidator,
    articles.list
  );

  router.get(
    "/feed",
    auth.authenticate,
    articlesFeedValidator,
    articles.feed
  );

  router.get("/:slug", auth.optionalAuthenticate, articles.get);

  router.post(
    "/",
    auth.authenticate,
    articlesCreateValidator,
    articles.create
  );

  router.put(
    "/:slug",
    auth.authenticate,
    articlesUpdateValidator,
    articles.update
  );

  router.delete("/:slug", auth.authenticate, articles.delete);

  router.post(
    "/:slug/comments",
    auth.authenticate,
    commentCreateValidator,
    comments.create
  );

  router.get("/:slug/comments", auth.optionalAuthenticate, comments.get);

  router.delete(
    "/:slug/comments/:id([0-9]+)",
    auth.authenticate,
    comments.delete
  );

  router.post("/:slug/favorite", auth.authenticate, articles.favorite);

  router.delete("/:slug/favorite", auth.authenticate, articles.unfavorite);

  return router;
}
