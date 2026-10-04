import express, { Express, NextFunction, Request, Response, Router } from 'express';
import { expressjwt as jwt } from 'express-jwt';
import dotenv from 'dotenv';

import { getPrismaClient } from './frameworks/database/prisma';
import { PrismaUserRepository } from './adapters/repositories/PrismaUserRepository';
import { PrismaArticleRepository } from './adapters/repositories/PrismaArticleRepository';
import { PrismaCommentRepository } from './adapters/repositories/PrismaCommentRepository';
import { PrismaTagRepository } from './adapters/repositories/TagRepository';

import { BcryptPasswordHasher } from './adapters/PasswordHasher';
import { JwtTokenGenerator } from './adapters/TokenGenerator';
import { SimpleSlugGenerator } from './adapters/SlugGenerator';

import { RegisterUserUseCase } from './core/use-cases/RegisterUserUseCase';
import { LoginUserUseCase } from './core/use-cases/LoginUserUseCase';
import { GetCurrentUserUseCase } from './core/use-cases/GetCurrentUserUseCase';
import { UpdateUserUseCase } from './core/use-cases/UpdateUserUseCase';
import { GetProfileUseCase } from './core/use-cases/GetProfileUseCase';
import { FollowUserUseCase } from './core/use-cases/FollowUserUseCase';
import { UnfollowUserUseCase } from './core/use-cases/UnfollowUserUseCase';
import { CreateArticleUseCase } from './core/use-cases/CreateArticleUseCase';
import { GetArticleUseCase } from './core/use-cases/GetArticleUseCase';
import { ListArticlesUseCase } from './core/use-cases/ListArticlesUseCase';
import { UpdateArticleUseCase } from './core/use-cases/UpdateArticleUseCase';
import { DeleteArticleUseCase } from './core/use-cases/DeleteArticleUseCase';
import { FavoriteArticleUseCase } from './core/use-cases/FavoriteArticleUseCase';
import { UnfavoriteArticleUseCase } from './core/use-cases/UnfavoriteArticleUseCase';
import { GetArticleFeedUseCase } from './core/use-cases/GetArticleFeedUseCase';
import { CreateCommentUseCase } from './core/use-cases/CreateCommentUseCase';
import { GetCommentsUseCase } from './core/use-cases/GetCommentsUseCase';
import { DeleteCommentUseCase } from './core/use-cases/DeleteCommentUseCase';
import { GetTagsUseCase } from './core/use-cases/GetTagsUseCase';

import { createRegisterUserController } from './adapters/controllers/registerUserController';
import { createLoginUserController } from './adapters/controllers/loginUserController';
import { createGetCurrentUserController } from './adapters/controllers/getCurrentUserController';
import { createUpdateUserController } from './adapters/controllers/updateUserController';
import { createGetProfileController } from './adapters/controllers/getProfileController';
import { createFollowUserController } from './adapters/controllers/followUserController';
import { createUnfollowUserController } from './adapters/controllers/unfollowUserController';
import { createCreateArticleController } from './adapters/controllers/createArticleController';
import { createGetArticleController } from './adapters/controllers/getArticleController';
import { createListArticlesController } from './adapters/controllers/listArticlesController';
import { createUpdateArticleController } from './adapters/controllers/updateArticleController';
import { createDeleteArticleController } from './adapters/controllers/deleteArticleController';
import { createFavoriteArticleController } from './adapters/controllers/favoriteArticleController';
import { createUnfavoriteArticleController } from './adapters/controllers/unfavoriteArticleController';
import { createGetArticleFeedController } from './adapters/controllers/getArticleFeedController';
import { createCreateCommentController } from './adapters/controllers/createCommentController';
import { createGetCommentsController } from './adapters/controllers/getCommentsController';
import { createDeleteCommentController } from './adapters/controllers/deleteCommentController';
import { createGetTagsController } from './adapters/controllers/getTagsController';

import * as validators from './adapters/middleware/articlesValidator';
import * as userValidators from './adapters/middleware/userValidator';
import * as commentValidators from './adapters/middleware/commentsValidator';
import { authenticator } from './adapters/middleware/auth/authenticator';
import { authErrorHandler, prismaErrorHandler, generalErrorHandler } from './adapters/middleware/errorHandling';

dotenv.config();

export function createApp(): Express {
  const app = express();

  const prisma = getPrismaClient();
  const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';

  const userRepository = new PrismaUserRepository(prisma);
  const articleRepository = new PrismaArticleRepository(prisma);
  const commentRepository = new PrismaCommentRepository(prisma);
  const tagRepository = new PrismaTagRepository(prisma);

  const passwordHasher = new BcryptPasswordHasher();
  const tokenGenerator = new JwtTokenGenerator(jwtSecret);
  const slugGenerator = new SimpleSlugGenerator();

  const registerUserUseCase = new RegisterUserUseCase(userRepository, passwordHasher, tokenGenerator);
  const loginUserUseCase = new LoginUserUseCase(userRepository, passwordHasher, tokenGenerator);
  const getCurrentUserUseCase = new GetCurrentUserUseCase(userRepository);
  const updateUserUseCase = new UpdateUserUseCase(userRepository);
  const getProfileUseCase = new GetProfileUseCase(userRepository);
  const followUserUseCase = new FollowUserUseCase(userRepository);
  const unfollowUserUseCase = new UnfollowUserUseCase(userRepository);

  const createArticleUseCase = new CreateArticleUseCase(articleRepository, tagRepository, slugGenerator, userRepository);
  const getArticleUseCase = new GetArticleUseCase(articleRepository);
  const listArticlesUseCase = new ListArticlesUseCase(articleRepository);
  const updateArticleUseCase = new UpdateArticleUseCase(articleRepository);
  const deleteArticleUseCase = new DeleteArticleUseCase(articleRepository);
  const favoriteArticleUseCase = new FavoriteArticleUseCase(articleRepository);
  const unfavoriteArticleUseCase = new UnfavoriteArticleUseCase(articleRepository);
  const getArticleFeedUseCase = new GetArticleFeedUseCase(articleRepository);

  const createCommentUseCase = new CreateCommentUseCase(commentRepository, articleRepository);
  const getCommentsUseCase = new GetCommentsUseCase(commentRepository, articleRepository);
  const deleteCommentUseCase = new DeleteCommentUseCase(commentRepository);

  const getTagsUseCase = new GetTagsUseCase(tagRepository);

  app.use(express.json());

  const usersRouter = createUsersRouter();
  const userRouter = createUserRouter();
  const profilesRouter = createProfilesRouter();
  const articlesRouter = createArticlesRouter();
  const tagsRouter = createTagsRouter();

  app.use('/api/users', usersRouter);
  app.use('/api/user', userRouter);
  app.use('/api/profiles', profilesRouter);
  app.use('/api/articles', articlesRouter);
  app.use('/api/tags', tagsRouter);

  app.get('/', (_req: Request, res: Response) => {
    return res.send('This is just the backend for RealWorld');
  });

  app.use(authErrorHandler, prismaErrorHandler, generalErrorHandler);

  function createUsersRouter() {
    const router = Router();
    router.post('/login', userValidators.userLoginValidator, createLoginUserController(loginUserUseCase));
    router.post('/', userValidators.userRegisterValidator, createRegisterUserController(registerUserUseCase));
    return router;
  }

  function createUserRouter() {
    const router = Router();
    router.use(jwt({ secret: jwtSecret, algorithms: ['HS256'] }));
    router.get('/', createGetCurrentUserController(getCurrentUserUseCase));
    router.put('/', userValidators.userUpdateValidator, createUpdateUserController(updateUserUseCase));
    return router;
  }

  function createProfilesRouter() {
    const router = Router();
    router.get('/:username', createGetProfileController(getProfileUseCase));
    router.post('/:username/follow', authenticator, createFollowUserController(followUserUseCase));
    router.delete('/:username/follow', authenticator, createUnfollowUserController(unfollowUserUseCase));
    return router;
  }

  function createArticlesRouter() {
    const router = Router();

    router.get('/', validators.articlesListValidator, createListArticlesController(listArticlesUseCase));
    router.get('/feed', authenticator, createGetArticleFeedController(getArticleFeedUseCase));
    router.get('/:slug', createGetArticleController(getArticleUseCase));

    router.post('/', authenticator, validators.articlesCreateValidator, createCreateArticleController(createArticleUseCase));
    router.put('/:slug', authenticator, validators.articlesUpdateValidator, createUpdateArticleController(updateArticleUseCase));
    router.delete('/:slug', authenticator, createDeleteArticleController(deleteArticleUseCase));

    router.post('/:slug/favorite', authenticator, createFavoriteArticleController(favoriteArticleUseCase));
    router.delete('/:slug/favorite', authenticator, createUnfavoriteArticleController(unfavoriteArticleUseCase));

    router.post('/:slug/comments', authenticator, commentValidators.commentCreateValidator, createCreateCommentController(createCommentUseCase));
    router.get('/:slug/comments', createGetCommentsController(getCommentsUseCase));
    router.delete('/:slug/comments/:id', authenticator, createDeleteCommentController(deleteCommentUseCase));

    return router;
  }

  function createTagsRouter() {
    const router = Router();
    router.get('/', createGetTagsController(getTagsUseCase));
    return router;
  }

  return app;
}
