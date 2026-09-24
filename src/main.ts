/**
 * Composition root.
 *
 * This is the only place allowed to know about every layer at once. It
 * instantiates the concrete Frameworks & Drivers (Prisma client, bcrypt, JWT,
 * winston, express-jwt), wires them into the Prisma repository adapters, injects
 * those into the use cases, builds the HTTP controllers/routers from the use
 * cases, and finally assembles the Express application. Nothing inward of this
 * file depends on a concrete implementation — every dependency is inverted
 * through a port or a narrow interface.
 */
import { ErrorRequestHandler } from "express";

// Frameworks & Drivers
import { env } from "./frameworks/config/env";
import logger from "./frameworks/logging/logger";
import prisma from "./frameworks/prisma/prismaClient";
import BcryptPasswordHasher from "./frameworks/security/BcryptPasswordHasher";
import JwtTokenService from "./frameworks/security/JwtTokenService";
import createAuthentication from "./frameworks/http/authentication";
import createApp from "./frameworks/http/createApp";

// Interface Adapters — repositories
import PrismaUserRepository from "./adapters/repositories/PrismaUserRepository";
import PrismaArticleRepository from "./adapters/repositories/PrismaArticleRepository";
import PrismaCommentRepository from "./adapters/repositories/PrismaCommentRepository";
import PrismaTagRepository from "./adapters/repositories/PrismaTagRepository";

// Interface Adapters — HTTP controllers
import makeUsersController from "./adapters/http/controllers/usersController";
import makeUserController from "./adapters/http/controllers/userController";
import makeProfileController from "./adapters/http/controllers/profileController";
import makeArticlesController from "./adapters/http/controllers/articlesController";
import makeCommentsController from "./adapters/http/controllers/commentsController";
import makeTagsController from "./adapters/http/controllers/tagsController";

// Interface Adapters — HTTP routers
import makeUsersRouter from "./adapters/http/routes/usersRoutes";
import makeUserRouter from "./adapters/http/routes/userRoutes";
import makeProfilesRouter from "./adapters/http/routes/profilesRoutes";
import makeArticlesRouter from "./adapters/http/routes/articlesRoutes";
import makeTagsRouter from "./adapters/http/routes/tagsRoutes";

// Interface Adapters — HTTP error handlers
import makeAuthErrorHandler from "./adapters/http/middleware/errorHandlers/authErrorHandler";
import makePrismaErrorHandler from "./adapters/http/middleware/errorHandlers/prismaErrorHandler";
import domainErrorHandler from "./adapters/http/middleware/errorHandlers/domainErrorHandler";
import makeGeneralErrorHandler from "./adapters/http/middleware/errorHandlers/generalErrorHandler";

// Use Cases
import RegisterUser from "./core/use-cases/user/RegisterUser";
import LoginUser from "./core/use-cases/user/LoginUser";
import GetCurrentUser from "./core/use-cases/user/GetCurrentUser";
import UpdateUser from "./core/use-cases/user/UpdateUser";
import GetProfile from "./core/use-cases/profile/GetProfile";
import FollowProfile from "./core/use-cases/profile/FollowProfile";
import UnfollowProfile from "./core/use-cases/profile/UnfollowProfile";
import CreateArticle from "./core/use-cases/article/CreateArticle";
import GetArticle from "./core/use-cases/article/GetArticle";
import ListArticles from "./core/use-cases/article/ListArticles";
import FeedArticles from "./core/use-cases/article/FeedArticles";
import UpdateArticle from "./core/use-cases/article/UpdateArticle";
import DeleteArticle from "./core/use-cases/article/DeleteArticle";
import FavoriteArticle from "./core/use-cases/article/FavoriteArticle";
import UnfavoriteArticle from "./core/use-cases/article/UnfavoriteArticle";
import CreateComment from "./core/use-cases/comment/CreateComment";
import GetComments from "./core/use-cases/comment/GetComments";
import DeleteComment from "./core/use-cases/comment/DeleteComment";
import GetTags from "./core/use-cases/tag/GetTags";

// --- Frameworks & Drivers -------------------------------------------------
const passwordHasher = new BcryptPasswordHasher();
const tokenService = new JwtTokenService(env.jwtSecret);
const auth = createAuthentication(env.jwtSecret);

// --- Interface Adapters: repositories -------------------------------------
const userRepository = new PrismaUserRepository(prisma);
const articleRepository = new PrismaArticleRepository(prisma);
const commentRepository = new PrismaCommentRepository(prisma);
const tagRepository = new PrismaTagRepository(prisma);

// --- Use Cases ------------------------------------------------------------
const registerUser = new RegisterUser(
  userRepository,
  passwordHasher,
  tokenService
);
const loginUser = new LoginUser(userRepository, passwordHasher, tokenService);
const getCurrentUser = new GetCurrentUser(userRepository, tokenService);
const updateUser = new UpdateUser(userRepository, passwordHasher, tokenService);

const getProfile = new GetProfile(userRepository);
const followProfile = new FollowProfile(userRepository);
const unfollowProfile = new UnfollowProfile(userRepository);

const createArticle = new CreateArticle(
  userRepository,
  articleRepository,
  tagRepository
);
const getArticle = new GetArticle(userRepository, articleRepository);
const listArticles = new ListArticles(userRepository, articleRepository);
const feedArticles = new FeedArticles(userRepository, articleRepository);
const updateArticle = new UpdateArticle(userRepository, articleRepository);
const deleteArticle = new DeleteArticle(userRepository, articleRepository);
const favoriteArticle = new FavoriteArticle(userRepository, articleRepository);
const unfavoriteArticle = new UnfavoriteArticle(
  userRepository,
  articleRepository
);

const createComment = new CreateComment(userRepository, commentRepository);
const getComments = new GetComments(userRepository, commentRepository);
const deleteComment = new DeleteComment(userRepository, commentRepository);

const getTags = new GetTags(tagRepository);

// --- Interface Adapters: controllers --------------------------------------
const usersController = makeUsersController({ registerUser, loginUser });
const userController = makeUserController({ getCurrentUser, updateUser });
const profileController = makeProfileController({
  getProfile,
  followProfile,
  unfollowProfile,
});
const articlesController = makeArticlesController({
  createArticle,
  getArticle,
  listArticles,
  feedArticles,
  updateArticle,
  deleteArticle,
  favoriteArticle,
  unfavoriteArticle,
});
const commentsController = makeCommentsController({
  createComment,
  getComments,
  deleteComment,
});
const tagsController = makeTagsController({ getTags });

// --- Interface Adapters: routers ------------------------------------------
const routers = {
  users: makeUsersRouter(usersController),
  user: makeUserRouter(userController, auth),
  profiles: makeProfilesRouter(profileController, auth),
  articles: makeArticlesRouter(articlesController, commentsController, auth),
  tags: makeTagsRouter(tagsController),
};

// --- Interface Adapters: error handlers -----------------------------------
// Order mirrors the original pipeline: auth-library errors, then domain
// errors, then Prisma errors, then the catch-all handler.
const errorHandlers: ErrorRequestHandler[] = [
  makeAuthErrorHandler(logger),
  domainErrorHandler,
  makePrismaErrorHandler(logger),
  makeGeneralErrorHandler(logger),
];

// --- Frameworks & Drivers: assemble the HTTP application ------------------
const app = createApp(routers, errorHandlers);

export default app;

// Start the server only when this module is the process entry point, so that
// tests can import the app without opening a socket.
if (require.main === module) {
  app.listen(env.port, function () {
    console.log(`Express Server initiated listening on port ${env.port}`);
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
