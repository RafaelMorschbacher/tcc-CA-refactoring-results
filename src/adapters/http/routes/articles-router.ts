import { RequestHandler, Router } from "express";
import { makeArticleControllers } from "../controllers/article-controllers";
import { makeCommentControllers } from "../controllers/comment-controllers";
import {
  articlesCreateValidator,
  articlesFeedValidator,
  articlesListValidator,
  articlesUpdateValidator,
} from "../validators/article-validators";
import { commentCreateValidator } from "../validators/comment-validators";

/**
 * Builds the `/api/articles` router (including the nested comment routes) from
 * its controllers and the authentication middleware.
 */
export function makeArticlesRouter(
  articles: ReturnType<typeof makeArticleControllers>,
  comments: ReturnType<typeof makeCommentControllers>,
  auth: { authenticate: RequestHandler; optionalAuthenticate: RequestHandler }
): Router {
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

  router.delete("/:slug", auth.authenticate, articles.remove);

  router.post(
    "/:slug/comments",
    auth.authenticate,
    commentCreateValidator,
    comments.create
  );

  router.get(
    "/:slug/comments",
    auth.optionalAuthenticate,
    comments.list
  );

  router.delete(
    "/:slug/comments/:id([0-9]+)",
    auth.authenticate,
    comments.remove
  );

  router.post("/:slug/favorite", auth.authenticate, articles.favorite);

  router.delete("/:slug/favorite", auth.authenticate, articles.unfavorite);

  return router;
}
