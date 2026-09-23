import * as dotenv from "dotenv";
import express, { Express } from "express";

import { makeArticleControllers } from "./adapters/http/controllers/article-controllers";
import { makeCommentControllers } from "./adapters/http/controllers/comment-controllers";
import { makeProfileControllers } from "./adapters/http/controllers/profile-controllers";
import { makeTagControllers } from "./adapters/http/controllers/tag-controllers";
import { makeUserControllers } from "./adapters/http/controllers/user-controllers";
import { makeUsersControllers } from "./adapters/http/controllers/users-controllers";
import { makeArticlesRouter } from "./adapters/http/routes/articles-router";
import { makeProfilesRouter } from "./adapters/http/routes/profiles-router";
import { makeTagsRouter } from "./adapters/http/routes/tags-router";
import { makeUserRouter } from "./adapters/http/routes/user-router";
import { makeUsersRouter } from "./adapters/http/routes/users-router";
import { PrismaArticleRepository } from "./adapters/repositories/prisma/prisma-article-repository";
import { PrismaCommentRepository } from "./adapters/repositories/prisma/prisma-comment-repository";
import { PrismaTagRepository } from "./adapters/repositories/prisma/prisma-tag-repository";
import { PrismaUserRepository } from "./adapters/repositories/prisma/prisma-user-repository";
import { BcryptPasswordHasher } from "./adapters/security/bcrypt-password-hasher";
import { JwtTokenService } from "./adapters/security/jwt-token-service";

import { CreateArticle } from "./core/use-cases/articles/create-article";
import { DeleteArticle } from "./core/use-cases/articles/delete-article";
import { FavoriteArticle } from "./core/use-cases/articles/favorite-article";
import { FeedArticles } from "./core/use-cases/articles/feed-articles";
import { GetArticle } from "./core/use-cases/articles/get-article";
import { ListArticles } from "./core/use-cases/articles/list-articles";
import { UnfavoriteArticle } from "./core/use-cases/articles/unfavorite-article";
import { UpdateArticle } from "./core/use-cases/articles/update-article";
import { CreateComment } from "./core/use-cases/comments/create-comment";
import { DeleteComment } from "./core/use-cases/comments/delete-comment";
import { GetComments } from "./core/use-cases/comments/get-comments";
import { FollowProfile } from "./core/use-cases/profiles/follow-profile";
import { GetProfile } from "./core/use-cases/profiles/get-profile";
import { UnfollowProfile } from "./core/use-cases/profiles/unfollow-profile";
import { GetTags } from "./core/use-cases/tags/get-tags";
import { GetCurrentUser } from "./core/use-cases/user/get-current-user";
import { UpdateUser } from "./core/use-cases/user/update-user";
import { LoginUser } from "./core/use-cases/users/login-user";
import { RegisterUser } from "./core/use-cases/users/register-user";

import { createPrismaClient } from "./frameworks/db/prisma-client";
import { createAuthMiddleware } from "./frameworks/http/auth-middleware";
import {
  authErrorHandler,
  generalErrorHandler,
  prismaErrorHandler,
} from "./frameworks/http/error-handlers";

/**
 * Composition root: wires the Frameworks & Drivers, Interface Adapters and
 * Use Cases together and returns the configured Express application.
 */
export function buildApp(): Express {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET missing in environment.");
  }

  // Frameworks & Drivers ----------------------------------------------------
  const prisma = createPrismaClient();
  const auth = createAuthMiddleware(jwtSecret);

  // Interface Adapters (repositories & security) ----------------------------
  const users = new PrismaUserRepository(prisma);
  const articles = new PrismaArticleRepository(prisma);
  const comments = new PrismaCommentRepository(prisma);
  const tags = new PrismaTagRepository(prisma);
  const hasher = new BcryptPasswordHasher();
  const tokens = new JwtTokenService(jwtSecret);

  // Use Cases ---------------------------------------------------------------
  const usersControllers = makeUsersControllers({
    registerUser: new RegisterUser(users, hasher, tokens),
    loginUser: new LoginUser(users, hasher, tokens),
  });

  const userControllers = makeUserControllers({
    getCurrentUser: new GetCurrentUser(users, tokens),
    updateUser: new UpdateUser(users, hasher, tokens),
  });

  const profileControllers = makeProfileControllers({
    getProfile: new GetProfile(users),
    followProfile: new FollowProfile(users),
    unfollowProfile: new UnfollowProfile(users),
  });

  const articleControllers = makeArticleControllers({
    createArticle: new CreateArticle(users, articles, tags),
    getArticle: new GetArticle(users, articles),
    listArticles: new ListArticles(users, articles),
    feedArticles: new FeedArticles(users, articles),
    updateArticle: new UpdateArticle(users, articles),
    deleteArticle: new DeleteArticle(users, articles),
    favoriteArticle: new FavoriteArticle(users, articles),
    unfavoriteArticle: new UnfavoriteArticle(users, articles),
  });

  const commentControllers = makeCommentControllers({
    createComment: new CreateComment(users, comments),
    getComments: new GetComments(users, comments),
    deleteComment: new DeleteComment(users, comments),
  });

  const tagControllers = makeTagControllers({
    getTags: new GetTags(tags),
  });

  // HTTP application --------------------------------------------------------
  const app = express();

  // Allows parsing of json in the body of the request.
  app.use(express.json());

  app.use("/api/users", makeUsersRouter(usersControllers));

  app.use("/api/user", makeUserRouter(userControllers, auth.authenticate));

  app.use(
    "/api/profiles",
    makeProfilesRouter(profileControllers, auth)
  );

  app.use(
    "/api/articles",
    makeArticlesRouter(articleControllers, commentControllers, auth)
  );

  app.use("/api/tags", makeTagsRouter(tagControllers));

  app.get("/", function (_req, res) {
    return res.send("This is just the backend for RealWorld");
  });

  app.use(authErrorHandler, prismaErrorHandler, generalErrorHandler);

  return app;
}

dotenv.config();

const app = buildApp();

export default app;

// Start the HTTP server only when this module is executed directly, so that
// tests can import the app without opening a socket.
if (require.main === module) {
  const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  app.listen(port, function () {
    console.log(`Express Server initiated listening on port ${port}`);
  });

  process.on("SIGTERM", function () {
    console.log(`SIGTERM signal received: closing HTTP server.`);
    process.exit();
  });

  process.on("SIGINT", function () {
    console.log(`SIGINT signal received: closing HTTP server.`);
    process.exit();
  });
}
