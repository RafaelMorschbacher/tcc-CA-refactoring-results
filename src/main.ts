import express, { Express, Router } from "express";
import {
  prismaClient,
  authenticate,
  optionalAuthenticate,
  generalErrorHandler,
  authErrorHandler,
  prismaErrorHandler,
  userLoginValidator,
  userRegisterValidator,
  userUpdateValidator,
  articlesCreateValidator,
  articlesUpdateValidator,
  articlesListValidator,
  articlesFeedValidator,
  commentCreateValidator,
} from "./frameworks";
import {
  PrismaUserRepository,
  PrismaArticleRepository,
  PrismaCommentRepository,
  PrismaTagRepository,
} from "./adapters/repositories";
import {
  BcryptPasswordHasher,
  JwtTokenService,
  SlugGeneratorImpl,
} from "./adapters/services";
import {
  RegisterUserUseCase,
  LoginUserUseCase,
  GetCurrentUserUseCase,
  UpdateUserUseCase,
  GetProfileUseCase,
  FollowProfileUseCase,
  UnfollowProfileUseCase,
  CreateArticleUseCase,
  GetArticleUseCase,
  ListArticlesUseCase,
  GetArticleFeedUseCase,
  UpdateArticleUseCase,
  DeleteArticleUseCase,
  FavoriteArticleUseCase,
  UnfavoriteArticleUseCase,
  CreateCommentUseCase,
  GetCommentsUseCase,
  DeleteCommentUseCase,
  ListTagsUseCase,
} from "./core/use-cases";
import {
  createRegisterUserController,
  createLoginUserController,
  createGetCurrentUserController,
  createUpdateUserController,
  createGetProfileController,
  createFollowProfileController,
  createUnfollowProfileController,
  createCreateArticleController,
  createGetArticleController,
  createListArticlesController,
  createGetArticleFeedController,
  createUpdateArticleController,
  createDeleteArticleController,
  createFavoriteArticleController,
  createUnfavoriteArticleController,
  createCreateCommentController,
  createGetCommentsController,
  createDeleteCommentController,
  createListTagsController,
} from "./adapters";

export function createApp(): Express {
  const app = express();

  app.use(express.json());

  // Initialize repositories
  const userRepository = new PrismaUserRepository(prismaClient);
  const articleRepository = new PrismaArticleRepository(prismaClient);
  const commentRepository = new PrismaCommentRepository(prismaClient);
  const tagRepository = new PrismaTagRepository(prismaClient);

  // Initialize services
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) throw new Error("JWT_SECRET missing in environment");

  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(jwtSecret);
  const slugGenerator = new SlugGeneratorImpl();

  // Initialize use cases
  const registerUserUseCase = new RegisterUserUseCase(
    userRepository,
    passwordHasher,
    tokenService
  );
  const loginUserUseCase = new LoginUserUseCase(
    userRepository,
    passwordHasher,
    tokenService
  );
  const getCurrentUserUseCase = new GetCurrentUserUseCase(userRepository);
  const updateUserUseCase = new UpdateUserUseCase(userRepository, passwordHasher);
  const getProfileUseCase = new GetProfileUseCase(userRepository);
  const followProfileUseCase = new FollowProfileUseCase(userRepository);
  const unfollowProfileUseCase = new UnfollowProfileUseCase(userRepository);

  const createArticleUseCase = new CreateArticleUseCase(
    articleRepository,
    slugGenerator
  );
  const getArticleUseCase = new GetArticleUseCase(articleRepository);
  const listArticlesUseCase = new ListArticlesUseCase(articleRepository);
  const getArticleFeedUseCase = new GetArticleFeedUseCase(articleRepository);
  const updateArticleUseCase = new UpdateArticleUseCase(articleRepository);
  const deleteArticleUseCase = new DeleteArticleUseCase(articleRepository);
  const favoriteArticleUseCase = new FavoriteArticleUseCase(articleRepository);
  const unfavoriteArticleUseCase = new UnfavoriteArticleUseCase(
    articleRepository
  );

  const createCommentUseCase = new CreateCommentUseCase(commentRepository);
  const getCommentsUseCase = new GetCommentsUseCase(commentRepository);
  const deleteCommentUseCase = new DeleteCommentUseCase(commentRepository);

  const listTagsUseCase = new ListTagsUseCase(tagRepository);

  // Initialize controllers
  const registerUserController = createRegisterUserController(registerUserUseCase);
  const loginUserController = createLoginUserController(loginUserUseCase);
  const getCurrentUserController = createGetCurrentUserController(getCurrentUserUseCase);
  const updateUserController = createUpdateUserController(updateUserUseCase);
  const getProfileController = createGetProfileController(getProfileUseCase);
  const followProfileController = createFollowProfileController(followProfileUseCase, getProfileUseCase);
  const unfollowProfileController = createUnfollowProfileController(unfollowProfileUseCase, getProfileUseCase);

  const createArticleController = createCreateArticleController(createArticleUseCase);
  const getArticleController = createGetArticleController(getArticleUseCase);
  const listArticlesController = createListArticlesController(listArticlesUseCase);
  const getArticleFeedController = createGetArticleFeedController(getArticleFeedUseCase);
  const updateArticleController = createUpdateArticleController(updateArticleUseCase);
  const deleteArticleController = createDeleteArticleController(deleteArticleUseCase);
  const favoriteArticleController = createFavoriteArticleController(favoriteArticleUseCase);
  const unfavoriteArticleController = createUnfavoriteArticleController(
    unfavoriteArticleUseCase
  );

  const createCommentController = createCreateCommentController(createCommentUseCase);
  const getCommentsController = createGetCommentsController(getCommentsUseCase);
  const deleteCommentController = createDeleteCommentController(deleteCommentUseCase);

  const listTagsController = createListTagsController(listTagsUseCase);

  // Routes setup
  const usersRouter = Router();
  usersRouter.post("/", userRegisterValidator, registerUserController);
  usersRouter.post("/login", userLoginValidator, loginUserController);
  app.use("/api/users", usersRouter);

  const userRouter = Router();
  userRouter.get("/", authenticate, getCurrentUserController);
  userRouter.put("/", authenticate, userUpdateValidator, updateUserController);
  app.use("/api/user", userRouter);

  const profilesRouter = Router();
  profilesRouter.get("/:username", optionalAuthenticate, getProfileController);
  profilesRouter.post("/:username/follow", authenticate, followProfileController);
  profilesRouter.delete("/:username/follow", authenticate, unfollowProfileController);
  app.use("/api/profiles", profilesRouter);

  const articlesRouter = Router();
  articlesRouter.get("/feed", authenticate, articlesFeedValidator, getArticleFeedController);
  articlesRouter.get("/", optionalAuthenticate, articlesListValidator, listArticlesController);
  articlesRouter.post("/", authenticate, articlesCreateValidator, createArticleController);
  articlesRouter.get("/:slug", optionalAuthenticate, getArticleController);
  articlesRouter.put("/:slug", authenticate, articlesUpdateValidator, updateArticleController);
  articlesRouter.delete("/:slug", authenticate, deleteArticleController);
  articlesRouter.post("/:slug/favorite", authenticate, favoriteArticleController);
  articlesRouter.delete("/:slug/favorite", authenticate, unfavoriteArticleController);
  articlesRouter.post("/:slug/comments", authenticate, commentCreateValidator, createCommentController);
  articlesRouter.get("/:slug/comments", optionalAuthenticate, getCommentsController);
  articlesRouter.delete("/:slug/comments/:id", authenticate, deleteCommentController);
  app.use("/api/articles", articlesRouter);

  const tagsRouter = Router();
  tagsRouter.get("/", listTagsController);
  app.use("/api/tags", tagsRouter);

  app.get("/", (_req, res) => {
    return res.send("This is just the backend for RealWorld");
  });

  app.use(authErrorHandler, prismaErrorHandler, generalErrorHandler);

  return app;
}
