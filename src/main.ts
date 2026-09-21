import { createPrismaClient } from "./frameworks/prisma";
import { createApp } from "./frameworks/app";

import { PrismaUserRepository } from "./adapters/repositories/prismaUserRepository";
import { PrismaArticleRepository } from "./adapters/repositories/prismaArticleRepository";
import { PrismaCommentRepository } from "./adapters/repositories/prismaCommentRepository";
import { PrismaTagRepository } from "./adapters/repositories/prismaTagRepository";

import { BcryptPasswordService } from "./adapters/services/bcryptPasswordService";
import { JwtTokenService } from "./adapters/services/jwtTokenService";

import { LoginUserUseCase } from "./core/use-cases/users/loginUser";
import { RegisterUserUseCase } from "./core/use-cases/users/registerUser";
import { GetUserUseCase } from "./core/use-cases/users/getUser";
import { UpdateUserUseCase } from "./core/use-cases/users/updateUser";
import { GetProfileUseCase } from "./core/use-cases/profiles/getProfile";
import { FollowProfileUseCase } from "./core/use-cases/profiles/followProfile";
import { UnfollowProfileUseCase } from "./core/use-cases/profiles/unfollowProfile";
import { ListArticlesUseCase } from "./core/use-cases/articles/listArticles";
import { FeedArticlesUseCase } from "./core/use-cases/articles/feedArticles";
import { GetArticleUseCase } from "./core/use-cases/articles/getArticle";
import { CreateArticleUseCase } from "./core/use-cases/articles/createArticle";
import { UpdateArticleUseCase } from "./core/use-cases/articles/updateArticle";
import { DeleteArticleUseCase } from "./core/use-cases/articles/deleteArticle";
import { FavoriteArticleUseCase } from "./core/use-cases/articles/favoriteArticle";
import { UnfavoriteArticleUseCase } from "./core/use-cases/articles/unfavoriteArticle";
import { CreateCommentUseCase } from "./core/use-cases/comments/createComment";
import { GetCommentsUseCase } from "./core/use-cases/comments/getComments";
import { DeleteCommentUseCase } from "./core/use-cases/comments/deleteComment";
import { GetTagsUseCase } from "./core/use-cases/tags/getTags";

import { makeUsersLogin } from "./adapters/controllers/usersController/usersLogin";
import { makeUsersRegister } from "./adapters/controllers/usersController/usersRegister";
import { makeUserGet } from "./adapters/controllers/userController/userGet";
import { makeUserUpdate } from "./adapters/controllers/userController/userUpdate";
import { makeGetProfile } from "./adapters/controllers/profileController/getProfile";
import { makeFollowProfile } from "./adapters/controllers/profileController/followProfile";
import { makeUnfollowProfile } from "./adapters/controllers/profileController/unfollowProfile";
import { makeArticlesList } from "./adapters/controllers/articlesController/articlesList";
import { makeArticlesFeed } from "./adapters/controllers/articlesController/articlesFeed";
import { makeArticlesGet } from "./adapters/controllers/articlesController/articlesGet";
import { makeArticlesCreate } from "./adapters/controllers/articlesController/articlesCreate";
import { makeArticlesUpdate } from "./adapters/controllers/articlesController/articlesUpdate";
import { makeArticlesDelete } from "./adapters/controllers/articlesController/articlesDelete";
import { makeArticlesFavorite } from "./adapters/controllers/articlesController/articlesFavorite";
import { makeArticlesUnfavorite } from "./adapters/controllers/articlesController/articlesUnfavorite";
import { makeCreateComment } from "./adapters/controllers/commentsController/createComment";
import { makeGetComments } from "./adapters/controllers/commentsController/getComments";
import { makeDeleteComment } from "./adapters/controllers/commentsController/deleteComment";
import { makeGetTags } from "./adapters/controllers/tagsController/getTags";

import { createAuthMiddleware } from "./adapters/auth/authenticator";

import {
  userLoginValidator,
  userRegisterValidator,
  userUpdateValidator,
} from "./adapters/validators/userValidator";
import {
  articlesCreateValidator,
  articlesUpdateValidator,
  articlesListValidator,
  articlesFeedValidator,
} from "./adapters/validators/articlesValidator";
import { commentCreateValidator } from "./adapters/validators/commentValidator";

import { authErrorHandler } from "./adapters/errors/authErrorHandler";
import { prismaErrorHandler } from "./adapters/errors/prismaErrorHandler";
import { generalErrorHandler } from "./adapters/errors/generalErrorHandler";

import { createUsersRouter } from "./adapters/routes/usersRouter";
import { createUserRouter } from "./adapters/routes/userRouter";
import { createProfilesRouter } from "./adapters/routes/profilesRouter";
import { createArticlesRouter } from "./adapters/routes/articlesRouter";
import { createTagsRouter } from "./adapters/routes/tagsRouter";

const jwtSecret = process.env.JWT_SECRET ?? "secret";

// Infrastructure
const prisma = createPrismaClient();

// Repositories
const userRepo = new PrismaUserRepository(prisma);
const articleRepo = new PrismaArticleRepository(prisma);
const commentRepo = new PrismaCommentRepository(prisma);
const tagRepo = new PrismaTagRepository(prisma);

// Services
const passwordService = new BcryptPasswordService();
const tokenService = new JwtTokenService(jwtSecret);

// Auth middleware
const { authenticate, optionalAuthenticate } = createAuthMiddleware(jwtSecret);

// Use cases
const loginUserUseCase = new LoginUserUseCase(userRepo, passwordService, tokenService);
const registerUserUseCase = new RegisterUserUseCase(userRepo, passwordService, tokenService);
const getUserUseCase = new GetUserUseCase(userRepo, tokenService);
const updateUserUseCase = new UpdateUserUseCase(userRepo, passwordService, tokenService);
const getProfileUseCase = new GetProfileUseCase(userRepo);
const followProfileUseCase = new FollowProfileUseCase(userRepo);
const unfollowProfileUseCase = new UnfollowProfileUseCase(userRepo);
const listArticlesUseCase = new ListArticlesUseCase(articleRepo, userRepo);
const feedArticlesUseCase = new FeedArticlesUseCase(articleRepo, userRepo);
const getArticleUseCase = new GetArticleUseCase(articleRepo, userRepo);
const createArticleUseCase = new CreateArticleUseCase(articleRepo, userRepo);
const updateArticleUseCase = new UpdateArticleUseCase(articleRepo, userRepo);
const deleteArticleUseCase = new DeleteArticleUseCase(articleRepo, userRepo);
const favoriteArticleUseCase = new FavoriteArticleUseCase(articleRepo, userRepo);
const unfavoriteArticleUseCase = new UnfavoriteArticleUseCase(articleRepo, userRepo);
const createCommentUseCase = new CreateCommentUseCase(commentRepo, userRepo);
const getCommentsUseCase = new GetCommentsUseCase(commentRepo, userRepo);
const deleteCommentUseCase = new DeleteCommentUseCase(commentRepo, userRepo);
const getTagsUseCase = new GetTagsUseCase(tagRepo);

// Routers
const usersRouter = createUsersRouter({
  authenticate,
  userLoginValidator,
  userRegisterValidator,
  usersLogin: makeUsersLogin(loginUserUseCase),
  usersRegister: makeUsersRegister(registerUserUseCase),
});

const userRouter = createUserRouter({
  authenticate,
  userUpdateValidator,
  userGet: makeUserGet(getUserUseCase),
  userUpdate: makeUserUpdate(updateUserUseCase),
});

const profilesRouter = createProfilesRouter({
  authenticate,
  optionalAuthenticate,
  getProfile: makeGetProfile(getProfileUseCase),
  followProfile: makeFollowProfile(followProfileUseCase),
  unfollowProfile: makeUnfollowProfile(unfollowProfileUseCase),
});

const articlesRouter = createArticlesRouter({
  authenticate,
  optionalAuthenticate,
  articlesListValidator,
  articlesFeedValidator,
  articlesCreateValidator,
  articlesUpdateValidator,
  commentCreateValidator,
  articlesList: makeArticlesList(listArticlesUseCase),
  articlesFeed: makeArticlesFeed(feedArticlesUseCase),
  articlesGet: makeArticlesGet(getArticleUseCase),
  articlesCreate: makeArticlesCreate(createArticleUseCase),
  articlesUpdate: makeArticlesUpdate(updateArticleUseCase),
  articlesDelete: makeArticlesDelete(deleteArticleUseCase),
  articlesFavorite: makeArticlesFavorite(favoriteArticleUseCase),
  articlesUnfavorite: makeArticlesUnfavorite(unfavoriteArticleUseCase),
  createComment: makeCreateComment(createCommentUseCase),
  getComments: makeGetComments(getCommentsUseCase),
  deleteComment: makeDeleteComment(deleteCommentUseCase),
});

const tagsRouter = createTagsRouter({
  getTags: makeGetTags(getTagsUseCase),
});

// App
export const app = createApp(
  [
    { path: "/api/users", router: usersRouter },
    { path: "/api/user", router: userRouter },
    { path: "/api/profiles", router: profilesRouter },
    { path: "/api/articles", router: articlesRouter },
    { path: "/api/tags", router: tagsRouter },
  ],
  [authErrorHandler, prismaErrorHandler, generalErrorHandler]
);

export default app;

if (require.main === module) {
  const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
  app.listen(port, function () {
    console.log(`Express Server initiated listening on port ${port}`);
  });

  process.on("SIGTERM", function () {
    console.log("SIGTERM signal received: closing HTTP server.");
    process.exit();
  });

  process.on("SIGINT", function () {
    console.log("SIGINT signal received: closing HTTP server.");
    process.exit();
  });
}
