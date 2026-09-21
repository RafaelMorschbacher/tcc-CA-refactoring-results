# Refactoring Log

## Metadata

| Field | Value |
|---|---|
| Date | 2026-09-21 |
| Model | claude-sonnet-4-6 |
| Effort | high |
| Baseline commit | 3703f12 |
| Test result | 10 suites, 74 tests – all pass |

---

## 1. Starting Architecture

The baseline was a Node.js/TypeScript Express + Prisma REST API serving the [RealWorld](https://github.com/gothinkster/realworld) spec. All logic was flat across three interleaved concerns:

- **`src/controllers/`** – Express handlers that called Prisma directly and imported `User`, `Tag`, `Article` types from `@prisma/client`.
- **`src/utils/db/`** – Per-model Prisma helpers (e.g. `userGetPrisma.ts`, `articleCreatePrisma.ts`). No abstraction layer; controllers imported helpers, which imported `PrismaClient`.
- **`src/utils/auth/`** – `createUserToken.ts` imported `User` from `@prisma/client` and read `process.env.JWT_SECRET` at module load.
- **`src/view/`** – Response-shaping functions (`userViewer.ts`, `articleViewer.ts`, etc.) that imported Prisma types directly.
- **`src/middleware/`** – Validators, auth middleware, and error handlers. `authenticator.ts` read `JWT_SECRET` at module scope.
- **`src/routes/api/`** – Express routers with direct imports of controllers and middleware.
- **`src/app.ts`** / **`src/server.ts`** – App assembly and server start in two separate files.

No dependency inversion existed anywhere. Inner logic was tightly coupled to Prisma, bcrypt, and JWT.

---

## 2. Target Architecture

Clean Architecture with four concentric layers, strict outward dependency direction only:

```
src/
├── core/
│   ├── entities/          # Domain types (TypeScript interfaces only)
│   └── use-cases/         # Business logic; depends only on ports
├── core/ports/            # Repository + service interfaces (abstractions)
├── adapters/
│   ├── repositories/      # Prisma implementations of repository ports
│   ├── services/          # bcrypt + JWT implementations of service ports
│   ├── controllers/       # Express handlers (factory functions)
│   ├── presenters/        # Response-shaping functions
│   ├── validators/        # Express middleware for request validation
│   ├── auth/              # express-jwt middleware factory
│   ├── errors/            # Express error handlers
│   └── routes/            # Router factory functions
├── frameworks/
│   ├── prisma.ts          # PrismaClient factory
│   ├── logger.ts          # Winston logger instance
│   └── app.ts             # Express app factory
└── main.ts                # Composition root; exports `app`
```

---

## 3. Key Decisions

### 3.1 Domain entities as pure TypeScript interfaces

`src/core/entities/` defines `User`, `UserWithRelations`, `ArticleFull`, `ArticleAuthor`, `CommentFull`, `CommentAuthor`, and `Tag` as plain TypeScript interfaces. No import from `@prisma/client` anywhere inside `src/core/`. Prisma's generated types are confined to the adapters layer.

### 3.2 Ports as TypeScript interfaces

`src/core/ports/` defines `IUserRepository`, `IArticleRepository`, `ICommentRepository`, `ITagRepository`, `IPasswordService`, and `ITokenService`. Use cases depend exclusively on these interfaces, never on concrete implementations.

### 3.3 Discriminated union return types from use cases

When a use case can fail in ways that require different HTTP status codes, it returns a discriminated union rather than throwing or returning `null`. Example: `LoginUserUseCase.execute()` returns `LoginUserResult | "not_found" | "wrong_password"`. Controllers do an exhaustive check and map each case to its HTTP status. This keeps HTTP semantics out of the domain layer while still conveying failure reason.

### 3.4 Factory function pattern for controllers and routers

Every controller is a `make*` factory (e.g. `makeUsersLogin(useCase)`) that closes over its use case and returns an Express `RequestHandler`. Every router is a `create*Router(deps)` factory accepting a deps object. This allows the composition root to wire dependencies explicitly with no global state.

### 3.5 Auth middleware as a factory

The original `authenticator.ts` read `process.env.JWT_SECRET` at module load time. The replacement `createAuthMiddleware(secret: string)` receives the secret as an argument, so the dependency is injected from `main.ts`. The same secret string also flows to `JwtTokenService`.

### 3.6 Composition root in `src/main.ts`

All `new` calls and dependency wiring are concentrated in `src/main.ts`. It exports `app` for test usage and uses `require.main === module` to conditionally start the HTTP server. This allows E2E tests to import the wired Express app without starting a server.

### 3.7 `slugfy` inlined into `PrismaArticleRepository`

The slug utility was only used when writing articles to the database. Rather than creating a shared utility visible to inner layers, it was inlined into `prismaArticleRepository.ts`, keeping it an infrastructure detail.

### 3.8 `PrismaClientKnownRequestError` import path

This Prisma v4 project exposes the error class at `@prisma/client/runtime` (not the v5+ path `/runtime/library`). The error handler was adjusted accordingly.

---

## 4. Files Deleted

| Path |
|---|
| `src/server.ts` |
| `src/app.ts` |
| `src/controllers/` (entire directory) |
| `src/middleware/` (entire directory) |
| `src/routes/` (entire directory) |
| `src/utils/` (entire directory) |
| `src/view/` (entire directory) |

---

## 5. Files Created

### `src/core/entities/`
- `user.ts` — `User`, `UserWithRelations`
- `article.ts` — `ArticleFull`, `ArticleAuthor`
- `comment.ts` — `CommentFull`, `CommentAuthor`
- `tag.ts` — `Tag`

### `src/core/ports/`
- `userRepository.ts` — `IUserRepository`
- `articleRepository.ts` — `IArticleRepository`, `ArticleListFilter`
- `commentRepository.ts` — `ICommentRepository`
- `tagRepository.ts` — `ITagRepository`
- `passwordService.ts` — `IPasswordService`
- `tokenService.ts` — `ITokenService`

### `src/core/use-cases/`
- `users/loginUser.ts`, `registerUser.ts`, `getUser.ts`, `updateUser.ts`
- `profiles/getProfile.ts`, `followProfile.ts`, `unfollowProfile.ts`
- `articles/listArticles.ts`, `feedArticles.ts`, `getArticle.ts`, `createArticle.ts`, `updateArticle.ts`, `deleteArticle.ts`, `favoriteArticle.ts`, `unfavoriteArticle.ts`
- `comments/createComment.ts`, `getComments.ts`, `deleteComment.ts`
- `tags/getTags.ts`

### `src/adapters/repositories/`
- `prismaUserRepository.ts`, `prismaArticleRepository.ts`, `prismaCommentRepository.ts`, `prismaTagRepository.ts`

### `src/adapters/services/`
- `bcryptPasswordService.ts`, `jwtTokenService.ts`

### `src/adapters/presenters/`
- `userPresenter.ts`, `profilePresenter.ts`, `articlePresenter.ts`, `commentPresenter.ts`, `tagPresenter.ts`

### `src/adapters/controllers/`
- `usersController/usersLogin.ts`, `usersRegister.ts`
- `userController/userGet.ts`, `userUpdate.ts`
- `profileController/getProfile.ts`, `followProfile.ts`, `unfollowProfile.ts`
- `articlesController/articlesList.ts`, `articlesFeed.ts`, `articlesGet.ts`, `articlesCreate.ts`, `articlesUpdate.ts`, `articlesDelete.ts`, `articlesFavorite.ts`, `articlesUnfavorite.ts`
- `commentsController/createComment.ts`, `getComments.ts`, `deleteComment.ts`
- `tagsController/getTags.ts`

### `src/adapters/validators/`
- `userValidator.ts`, `articlesValidator.ts`, `commentValidator.ts`, `validationError.ts`

### `src/adapters/auth/`
- `authenticator.ts` — `createAuthMiddleware(secret)`

### `src/adapters/errors/`
- `authErrorHandler.ts`, `prismaErrorHandler.ts`, `generalErrorHandler.ts`

### `src/adapters/routes/`
- `usersRouter.ts`, `userRouter.ts`, `profilesRouter.ts`, `articlesRouter.ts`, `tagsRouter.ts`

### `src/frameworks/`
- `prisma.ts` — `createPrismaClient()`
- `logger.ts` — Winston logger
- `app.ts` — `createApp(routers, errorHandlers)`

### Root
- `src/main.ts` — composition root; exports `app`

---

## 6. Other Changes

| File | Change |
|---|---|
| `package.json` | `"main"` → `dist/main.js`; `"start"` → `node dist/main.js`; `"develop"` → `src/main.ts` |
| `e2e/*.test.ts` | Import updated from `../src/app` → `../src/main` |
| `e2e/journeys/*.test.ts` | Import updated from `../../src/app` → `../../src/main` |

---

## 7. Test Results

```
Test Suites: 10 passed, 10 total
Tests:       74 passed, 74 total
```
