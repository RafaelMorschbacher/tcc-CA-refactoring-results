import { RequestHandler, Router } from "express";
import { makeUsersController } from "../../controllers/usersController";
import { makeUserController } from "../../controllers/userController";
import { makeProfileController } from "../../controllers/profileController";
import { makeArticlesController } from "../../controllers/articlesController";
import { makeCommentsController } from "../../controllers/commentsController";
import { makeTagsController } from "../../controllers/tagsController";
import {
  articlesCreateValidator,
  articlesFeedValidator,
  articlesListValidator,
  articlesUpdateValidator,
} from "../middleware/articleValidators";
import { commentCreateValidator } from "../middleware/commentValidator";
import {
  userLoginValidator,
  userRegisterValidator,
  userUpdateValidator,
} from "../middleware/userValidators";

export interface AuthMiddleware {
  authenticate: RequestHandler;
  optionalAuthenticate: RequestHandler;
}

export interface ApiControllers {
  users: ReturnType<typeof makeUsersController>;
  user: ReturnType<typeof makeUserController>;
  profile: ReturnType<typeof makeProfileController>;
  articles: ReturnType<typeof makeArticlesController>;
  comments: ReturnType<typeof makeCommentsController>;
  tags: ReturnType<typeof makeTagsController>;
}

/** Assembles the full `/api` router from injected controllers and middleware. */
export function makeApiRouter(
  controllers: ApiControllers,
  auth: AuthMiddleware
): Router {
  const api = Router();
  const { authenticate, optionalAuthenticate } = auth;

  // /api/users
  const users = Router();
  users.post("/login", userLoginValidator, controllers.users.login);
  users.post("/", userRegisterValidator, controllers.users.register);
  api.use("/users", users);

  // /api/user
  const user = Router();
  user.get("/", authenticate, controllers.user.get);
  user.put("/", authenticate, userUpdateValidator, controllers.user.update);
  api.use("/user", user);

  // /api/profiles
  const profiles = Router();
  profiles.get("/:username", optionalAuthenticate, controllers.profile.get);
  profiles.post("/:username/follow", authenticate, controllers.profile.follow);
  profiles.delete(
    "/:username/follow",
    authenticate,
    controllers.profile.unfollow
  );
  api.use("/profiles", profiles);

  // /api/articles
  const articles = Router();
  articles.get(
    "/",
    optionalAuthenticate,
    articlesListValidator,
    controllers.articles.list
  );
  articles.get(
    "/feed",
    authenticate,
    articlesFeedValidator,
    controllers.articles.feed
  );
  articles.get("/:slug", optionalAuthenticate, controllers.articles.get);
  articles.post(
    "/",
    authenticate,
    articlesCreateValidator,
    controllers.articles.create
  );
  articles.put(
    "/:slug",
    authenticate,
    articlesUpdateValidator,
    controllers.articles.update
  );
  articles.delete("/:slug", authenticate, controllers.articles.remove);
  articles.post(
    "/:slug/comments",
    authenticate,
    commentCreateValidator,
    controllers.comments.create
  );
  articles.get(
    "/:slug/comments",
    optionalAuthenticate,
    controllers.comments.get
  );
  articles.delete(
    "/:slug/comments/:id([0-9]+)",
    authenticate,
    controllers.comments.remove
  );
  articles.post(
    "/:slug/favorite",
    authenticate,
    controllers.articles.favorite
  );
  articles.delete(
    "/:slug/favorite",
    authenticate,
    controllers.articles.unfavorite
  );
  api.use("/articles", articles);

  // /api/tags
  const tags = Router();
  tags.get("/", controllers.tags.get);
  api.use("/tags", tags);

  return api;
}
