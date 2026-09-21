import express from "express";

import prismaClient from "../db/prisma";

import { PrismaUserRepository } from "../../adapters/repositories/PrismaUserRepository";
import { PrismaArticleRepository } from "../../adapters/repositories/PrismaArticleRepository";
import { PrismaCommentRepository } from "../../adapters/repositories/PrismaCommentRepository";
import { PrismaTagRepository } from "../../adapters/repositories/PrismaTagRepository";

import { JwtTokenService } from "../../adapters/auth/JwtTokenService";
import { BcryptPasswordService } from "../../adapters/auth/BcryptPasswordService";

import {
  RegisterUser,
  LoginUser,
  GetCurrentUser,
  UpdateUser,
} from "../../core/use-cases/UserUseCases";
import { GetProfile, FollowUser, UnfollowUser } from "../../core/use-cases/ProfileUseCases";
import {
  ListArticles,
  GetArticleFeed,
  GetArticle,
  CreateArticle,
  UpdateArticle,
  DeleteArticle,
  FavoriteArticle,
  UnfavoriteArticle,
} from "../../core/use-cases/ArticleUseCases";
import { GetComments, AddComment, DeleteComment } from "../../core/use-cases/CommentUseCases";
import { GetTags } from "../../core/use-cases/TagUseCases";

import { makeUsersController } from "../../adapters/controllers/usersController";
import { makeUserController } from "../../adapters/controllers/userController";
import { makeProfilesController } from "../../adapters/controllers/profilesController";
import { makeArticlesController } from "../../adapters/controllers/articlesController";
import { makeCommentsController } from "../../adapters/controllers/commentsController";
import { makeTagsController } from "../../adapters/controllers/tagsController";

import { makeUsersRouter } from "../../adapters/routes/users";
import { makeUserRouter } from "../../adapters/routes/user";
import { makeProfilesRouter } from "../../adapters/routes/profiles";
import { makeArticlesRouter } from "../../adapters/routes/articles";
import { makeTagsRouter } from "../../adapters/routes/tags";

import authErrorHandler from "../../adapters/middleware/errorHandling/authErrorHandler";
import prismaErrorHandler from "../../adapters/middleware/errorHandling/prismaErrorHandler";
import generalErrorHandler from "../../adapters/middleware/errorHandling/generalErrorHandler";

// Repositories
const userRepo = new PrismaUserRepository(prismaClient);
const articleRepo = new PrismaArticleRepository(prismaClient);
const commentRepo = new PrismaCommentRepository(prismaClient);
const tagRepo = new PrismaTagRepository(prismaClient);

// Services
const tokenService = new JwtTokenService();
const passwordService = new BcryptPasswordService();

// Use cases
const registerUser = new RegisterUser(userRepo, passwordService);
const loginUser = new LoginUser(userRepo, passwordService);
const getCurrentUser = new GetCurrentUser(userRepo);
const updateUser = new UpdateUser(userRepo, passwordService);

const getProfile = new GetProfile(userRepo);
const followUser = new FollowUser(userRepo);
const unfollowUser = new UnfollowUser(userRepo);

const listArticles = new ListArticles(articleRepo);
const getArticleFeed = new GetArticleFeed(articleRepo);
const getArticle = new GetArticle(articleRepo);
const createArticle = new CreateArticle(articleRepo, tagRepo);
const updateArticle = new UpdateArticle(articleRepo);
const deleteArticle = new DeleteArticle(articleRepo);
const favoriteArticle = new FavoriteArticle(articleRepo);
const unfavoriteArticle = new UnfavoriteArticle(articleRepo);

const getComments = new GetComments(commentRepo);
const addComment = new AddComment(commentRepo);
const deleteComment = new DeleteComment(commentRepo);

const getTags = new GetTags(tagRepo);

// Controllers
const usersCtrl = makeUsersController(registerUser, loginUser, tokenService);
const userCtrl = makeUserController(getCurrentUser, updateUser, tokenService);
const profilesCtrl = makeProfilesController(getProfile, followUser, unfollowUser, getCurrentUser);
const articlesCtrl = makeArticlesController(
  listArticles,
  getArticleFeed,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  favoriteArticle,
  unfavoriteArticle,
  getCurrentUser
);
const commentsCtrl = makeCommentsController(getComments, addComment, deleteComment, getCurrentUser);
const tagsCtrl = makeTagsController(getTags);

// Express app
const app = express();
app.use(express.json());

app.use("/api/users", makeUsersRouter(usersCtrl));
app.use("/api/user", makeUserRouter(userCtrl));
app.use("/api/profiles", makeProfilesRouter(profilesCtrl));
app.use("/api/articles", makeArticlesRouter(articlesCtrl, commentsCtrl));
app.use("/api/tags", makeTagsRouter(tagsCtrl));

app.get("/", function (_req, res) {
  return res.send("This is just the backend for RealWorld");
});

app.use(authErrorHandler, prismaErrorHandler, generalErrorHandler);

export default app;
