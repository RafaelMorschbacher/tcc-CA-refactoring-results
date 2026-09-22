import * as dotenv from "dotenv";
import express from "express";

import prismaClient from "./frameworks/prismaClient";
import logger from "./frameworks/logger";

import { PrismaUserRepository } from "./adapters/repositories/prismaUserRepository";
import { PrismaArticleRepository } from "./adapters/repositories/prismaArticleRepository";
import { PrismaCommentRepository } from "./adapters/repositories/prismaCommentRepository";
import { PrismaTagRepository } from "./adapters/repositories/prismaTagRepository";
import { BcryptPasswordHasher } from "./adapters/security/bcryptPasswordHasher";
import { JwtTokenService } from "./adapters/security/jwtTokenService";

import { LoginUser, RegisterUser } from "./core/use-cases/users/authenticate";
import {
  GetCurrentUser,
  UpdateUser,
} from "./core/use-cases/user/manageCurrentUser";
import {
  FollowProfile,
  GetProfile,
  UnfollowProfile,
} from "./core/use-cases/profiles/manageProfiles";
import {
  CreateArticle,
  DeleteArticle,
  FavoriteArticle,
  FeedArticles,
  GetArticle,
  ListArticles,
  UnfavoriteArticle,
  UpdateArticle,
} from "./core/use-cases/articles/manageArticles";
import {
  CreateComment,
  DeleteComment,
  GetComments,
} from "./core/use-cases/comments/manageComments";
import { GetTags } from "./core/use-cases/tags/getTags";

import { makeUsersController } from "./adapters/controllers/usersController";
import { makeUserController } from "./adapters/controllers/userController";
import { makeProfileController } from "./adapters/controllers/profileController";
import { makeArticlesController } from "./adapters/controllers/articlesController";
import { makeCommentsController } from "./adapters/controllers/commentsController";
import { makeTagsController } from "./adapters/controllers/tagsController";

import { makeAuthMiddleware } from "./adapters/http/middleware/authenticator";
import {
  domainErrorHandler,
  makeAuthErrorHandler,
  makeGeneralErrorHandler,
  makePrismaErrorHandler,
} from "./adapters/http/middleware/errorHandlers";
import { makeApiRouter } from "./adapters/http/routes";

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET missing in environment.");
}
const jwtSecret = process.env.JWT_SECRET;

// --- Frameworks & Drivers instances (injected inward) ---
const userRepository = new PrismaUserRepository(prismaClient);
const articleRepository = new PrismaArticleRepository(prismaClient);
const commentRepository = new PrismaCommentRepository(prismaClient);
const tagRepository = new PrismaTagRepository(prismaClient);
const passwordHasher = new BcryptPasswordHasher();
const tokenService = new JwtTokenService(jwtSecret);

// --- Use cases (application business logic) ---
const controllers = {
  users: makeUsersController({
    registerUser: new RegisterUser(userRepository, passwordHasher, tokenService),
    loginUser: new LoginUser(userRepository, passwordHasher, tokenService),
  }),
  user: makeUserController({
    getCurrentUser: new GetCurrentUser(userRepository, tokenService),
    updateUser: new UpdateUser(userRepository, passwordHasher, tokenService),
  }),
  profile: makeProfileController({
    getProfile: new GetProfile(userRepository),
    followProfile: new FollowProfile(userRepository),
    unfollowProfile: new UnfollowProfile(userRepository),
  }),
  articles: makeArticlesController({
    createArticle: new CreateArticle(
      userRepository,
      articleRepository,
      tagRepository
    ),
    getArticle: new GetArticle(userRepository, articleRepository),
    listArticles: new ListArticles(userRepository, articleRepository),
    feedArticles: new FeedArticles(userRepository, articleRepository),
    updateArticle: new UpdateArticle(userRepository, articleRepository),
    deleteArticle: new DeleteArticle(userRepository, articleRepository),
    favoriteArticle: new FavoriteArticle(userRepository, articleRepository),
    unfavoriteArticle: new UnfavoriteArticle(userRepository, articleRepository),
  }),
  comments: makeCommentsController({
    createComment: new CreateComment(userRepository, commentRepository),
    getComments: new GetComments(userRepository, commentRepository),
    deleteComment: new DeleteComment(userRepository, commentRepository),
  }),
  tags: makeTagsController({ getTags: new GetTags(tagRepository) }),
};

const auth = makeAuthMiddleware(jwtSecret);

// --- Express application assembly ---
const app = express();

app.use(express.json());

app.use("/api", makeApiRouter(controllers, auth));

app.get("/", function (_req, res) {
  return res.send("This is just the backend for RealWorld");
});

app.use(
  makeAuthErrorHandler(logger),
  domainErrorHandler,
  makePrismaErrorHandler(logger),
  makeGeneralErrorHandler(logger)
);

export default app;
