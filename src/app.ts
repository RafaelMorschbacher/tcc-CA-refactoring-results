import express from "express";
import prisma from "./frameworks/prisma/client";

// Repositories
import { PrismaUserRepository } from "./adapters/repositories/PrismaUserRepository";
import { PrismaArticleRepository } from "./adapters/repositories/PrismaArticleRepository";
import { PrismaCommentRepository } from "./adapters/repositories/PrismaCommentRepository";
import { PrismaTagRepository } from "./adapters/repositories/PrismaTagRepository";

// Auth services
import { BcryptPasswordHasher } from "./adapters/auth/BcryptPasswordHasher";
import { JwtTokenService } from "./adapters/auth/JwtTokenService";

// Use cases
import { createLoginUserUseCase } from "./core/use-cases/users/loginUser";
import { createRegisterUserUseCase } from "./core/use-cases/users/registerUser";
import { createGetCurrentUserUseCase } from "./core/use-cases/users/getCurrentUser";
import { createUpdateUserUseCase } from "./core/use-cases/users/updateUser";
import { createGetProfileUseCase } from "./core/use-cases/profiles/getProfile";
import { createFollowProfileUseCase } from "./core/use-cases/profiles/followProfile";
import { createUnfollowProfileUseCase } from "./core/use-cases/profiles/unfollowProfile";
import { createCreateArticleUseCase } from "./core/use-cases/articles/createArticle";
import { createGetArticleUseCase } from "./core/use-cases/articles/getArticle";
import { createListArticlesUseCase } from "./core/use-cases/articles/listArticles";
import { createGetArticleFeedUseCase } from "./core/use-cases/articles/getArticleFeed";
import { createUpdateArticleUseCase } from "./core/use-cases/articles/updateArticle";
import { createDeleteArticleUseCase } from "./core/use-cases/articles/deleteArticle";
import { createFavoriteArticleUseCase } from "./core/use-cases/articles/favoriteArticle";
import { createUnfavoriteArticleUseCase } from "./core/use-cases/articles/unfavoriteArticle";
import { createCreateCommentUseCase } from "./core/use-cases/comments/createComment";
import { createGetCommentsUseCase } from "./core/use-cases/comments/getComments";
import { createDeleteCommentUseCase } from "./core/use-cases/comments/deleteComment";
import { createGetTagsUseCase } from "./core/use-cases/tags/getTags";

// Controllers
import { makeUsersLogin, makeUsersRegister } from "./adapters/controllers/usersController";
import { makeUserGet, makeUserUpdate } from "./adapters/controllers/userController";
import { makeGetProfile, makeFollowProfile, makeUnfollowProfile } from "./adapters/controllers/profilesController";
import {
  makeArticlesCreate,
  makeArticlesGet,
  makeArticlesList,
  makeArticlesFeed,
  makeArticlesUpdate,
  makeArticlesDelete,
  makeArticlesFavorite,
  makeArticlesUnfavorite,
} from "./adapters/controllers/articlesController";
import { makeCreateComment, makeGetComments, makeDeleteComment } from "./adapters/controllers/commentsController";
import { makeGetTags } from "./adapters/controllers/tagsController";

// Middleware
import { authenticate, optionalAuthenticate } from "./adapters/middleware/auth/authenticator";
import { authErrorHandler, prismaErrorHandler, generalErrorHandler } from "./adapters/middleware/errorHandling";
import userLoginValidator from "./adapters/middleware/validators/userLoginValidator";
import userRegisterValidator from "./adapters/middleware/validators/userRegisterValidator";
import userUpdateValidator from "./adapters/middleware/validators/userUpdateValidator";
import articlesCreateValidator from "./adapters/middleware/validators/articlesCreateValidator";
import articlesFeedValidator from "./adapters/middleware/validators/articlesFeedValidator";
import articlesListValidator from "./adapters/middleware/validators/articlesListValidator";
import articlesUpdateValidator from "./adapters/middleware/validators/articlesUpdateValidator";
import commentCreateValidator from "./adapters/middleware/validators/commentCreateValidator";

// Routers
import { makeUsersRouter } from "./adapters/routes/usersRouter";
import { makeUserRouter } from "./adapters/routes/userRouter";
import { makeProfilesRouter } from "./adapters/routes/profilesRouter";
import { makeArticlesRouter } from "./adapters/routes/articlesRouter";
import { makeTagsRouter } from "./adapters/routes/tagsRouter";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET missing in environment.");
}

// Wire up infrastructure
const userRepo = new PrismaUserRepository(prisma);
const articleRepo = new PrismaArticleRepository(prisma);
const commentRepo = new PrismaCommentRepository(prisma);
const tagRepo = new PrismaTagRepository(prisma);
const passwordHasher = new BcryptPasswordHasher();
const tokenService = new JwtTokenService(process.env.JWT_SECRET);

// Wire up use cases
const loginUser = createLoginUserUseCase(userRepo, passwordHasher, tokenService);
const registerUser = createRegisterUserUseCase(userRepo, passwordHasher, tokenService);
const getCurrentUser = createGetCurrentUserUseCase(userRepo, tokenService);
const updateUser = createUpdateUserUseCase(userRepo, passwordHasher, tokenService);
const getProfile = createGetProfileUseCase(userRepo);
const followProfile = createFollowProfileUseCase(userRepo);
const unfollowProfile = createUnfollowProfileUseCase(userRepo);
const createArticle = createCreateArticleUseCase(articleRepo, userRepo);
const getArticle = createGetArticleUseCase(articleRepo, userRepo);
const listArticles = createListArticlesUseCase(articleRepo, userRepo);
const getArticleFeed = createGetArticleFeedUseCase(articleRepo, userRepo);
const updateArticle = createUpdateArticleUseCase(articleRepo, userRepo);
const deleteArticle = createDeleteArticleUseCase(articleRepo, userRepo);
const favoriteArticle = createFavoriteArticleUseCase(articleRepo, userRepo);
const unfavoriteArticle = createUnfavoriteArticleUseCase(articleRepo, userRepo);
const createComment = createCreateCommentUseCase(commentRepo, userRepo);
const getComments = createGetCommentsUseCase(commentRepo, userRepo);
const deleteComment = createDeleteCommentUseCase(commentRepo, userRepo);
const getTags = createGetTagsUseCase(tagRepo);

// Wire up controllers
const usersLogin = makeUsersLogin(loginUser);
const usersRegister = makeUsersRegister(registerUser);
const userGet = makeUserGet(getCurrentUser);
const userUpdate = makeUserUpdate(updateUser);
const getProfileHandler = makeGetProfile(getProfile);
const followProfileHandler = makeFollowProfile(followProfile);
const unfollowProfileHandler = makeUnfollowProfile(unfollowProfile);
const articlesCreate = makeArticlesCreate(createArticle);
const articlesGet = makeArticlesGet(getArticle);
const articlesList = makeArticlesList(listArticles);
const articlesFeed = makeArticlesFeed(getArticleFeed);
const articlesUpdate = makeArticlesUpdate(updateArticle);
const articlesDelete = makeArticlesDelete(deleteArticle);
const articlesFavorite = makeArticlesFavorite(favoriteArticle);
const articlesUnfavorite = makeArticlesUnfavorite(unfavoriteArticle);
const createCommentHandler = makeCreateComment(createComment);
const getCommentsHandler = makeGetComments(getComments);
const deleteCommentHandler = makeDeleteComment(deleteComment);
const getTagsHandler = makeGetTags(getTags);

// Build routers
const usersRouter = makeUsersRouter(usersLogin, usersRegister, userLoginValidator, userRegisterValidator);
const userRouter = makeUserRouter(userGet, userUpdate, authenticate, userUpdateValidator);
const profilesRouter = makeProfilesRouter(
  getProfileHandler,
  followProfileHandler,
  unfollowProfileHandler,
  authenticate,
  optionalAuthenticate
);
const articlesRouter = makeArticlesRouter(
  articlesList,
  articlesFeed,
  articlesGet,
  articlesCreate,
  articlesUpdate,
  articlesDelete,
  articlesFavorite,
  articlesUnfavorite,
  createCommentHandler,
  getCommentsHandler,
  deleteCommentHandler,
  authenticate,
  optionalAuthenticate,
  articlesListValidator,
  articlesFeedValidator,
  articlesCreateValidator,
  articlesUpdateValidator,
  commentCreateValidator
);
const tagsRouter = makeTagsRouter(getTagsHandler);

// Build Express app
const app = express();
app.use(express.json());
app.use("/api/users", usersRouter);
app.use("/api/user", userRouter);
app.use("/api/profiles", profilesRouter);
app.use("/api/articles", articlesRouter);
app.use("/api/tags", tagsRouter);
app.get("/", function (_req, res) {
  return res.send("This is just the backend for RealWorld");
});
app.use(authErrorHandler, prismaErrorHandler, generalErrorHandler);

export default app;
