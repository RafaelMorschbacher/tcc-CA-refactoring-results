# Refactoring Log

## Project
realworld-express-prisma

## Approach
Full Clean Architecture restructuring following Robert C. Martin's dependency rule. All source code was reorganised into four concentric layers (`core/entities`, `core/use-cases`, `core/ports`, `adapters`, `frameworks`). Dependencies point exclusively inward: the domain has no knowledge of Express, Prisma, or any infrastructure detail.

## Directory Structure (after)

```
src/
├── core/
│   ├── entities/          # Plain TS interfaces – no framework imports
│   │   ├── article.ts
│   │   ├── comment.ts
│   │   ├── tag.ts
│   │   └── user.ts
│   ├── ports/             # Repository & service interfaces (dependency inversion)
│   │   ├── IArticleRepository.ts
│   │   ├── ICommentRepository.ts
│   │   ├── IPasswordService.ts
│   │   ├── ITagRepository.ts
│   │   ├── ITokenService.ts
│   │   └── IUserRepository.ts
│   └── use-cases/         # Application business rules
│       ├── ArticleUseCases.ts
│       ├── CommentUseCases.ts
│       ├── ProfileUseCases.ts
│       ├── TagUseCases.ts
│       └── UserUseCases.ts
├── adapters/
│   ├── auth/              # Infrastructure implementations of port interfaces
│   │   ├── BcryptPasswordService.ts
│   │   └── JwtTokenService.ts
│   ├── controllers/       # HTTP request/response translation (factory functions)
│   │   ├── articlesController.ts
│   │   ├── commentsController.ts
│   │   ├── profilesController.ts
│   │   ├── tagsController.ts
│   │   ├── userController.ts
│   │   └── usersController.ts
│   ├── middleware/
│   │   ├── auth/          # JWT authentication middleware
│   │   │   └── authenticator.ts
│   │   ├── errorHandling/ # Structured error-to-HTTP-status mapping
│   │   │   ├── authErrorHandler.ts
│   │   │   ├── generalErrorHandler.ts
│   │   │   └── prismaErrorHandler.ts
│   │   └── validators/    # Request body validation middleware
│   │       ├── articlesCreateValidator.ts
│   │       ├── articlesFeedValidator.ts
│   │       ├── articlesListValidator.ts
│   │       ├── articlesUpdateValidator.ts
│   │       ├── commentCreateValidator.ts
│   │       ├── userLoginValidator.ts
│   │       ├── userRegisterValidator.ts
│   │       ├── userUpdateValidator.ts
│   │       └── validationTypes.ts
│   ├── presenters/        # Domain → JSON view transformation
│   │   ├── articlePresenter.ts
│   │   ├── commentPresenter.ts
│   │   ├── profilePresenter.ts
│   │   ├── tagPresenter.ts
│   │   └── userPresenter.ts
│   ├── repositories/      # Prisma implementations of port interfaces
│   │   ├── PrismaArticleRepository.ts
│   │   ├── PrismaCommentRepository.ts
│   │   ├── PrismaTagRepository.ts
│   │   └── PrismaUserRepository.ts
│   └── routes/            # Express router factories
│       ├── articles.ts
│       ├── profiles.ts
│       ├── tags.ts
│       ├── user.ts
│       └── users.ts
├── frameworks/
│   ├── db/
│   │   └── prisma.ts      # PrismaClient singleton
│   ├── http/
│   │   └── app.ts         # Composition root: wires all dependencies, exports Express app
│   └── logger.ts          # Winston logger
└── main.ts                # Entry point: starts HTTP server
```

## Files Deleted

| Path | Reason |
|------|--------|
| `src/app.ts` | Replaced by `src/frameworks/http/app.ts` (composition root) |
| `src/server.ts` | Replaced by `src/main.ts` |
| `src/controllers/articlesController/` (10 files) | Controllers directly coupled to Prisma; replaced by use-case layer + adapter controllers |
| `src/controllers/commentsController/` (5 files) | Same as above |
| `src/controllers/profileController/` (4 files) | Same as above |
| `src/controllers/tagsController/` (2 files) | Same as above |
| `src/controllers/userController/` (2 files) | Same as above |
| `src/controllers/usersController/` (3 files) | Same as above |
| `src/middleware/articlesValidator/` | Moved to `src/adapters/middleware/validators/` |
| `src/middleware/authMiddleware/` | Moved to `src/adapters/middleware/auth/` |
| `src/middleware/commentValidator/` | Moved to `src/adapters/middleware/validators/` |
| `src/middleware/errorHandling/` | Moved to `src/adapters/middleware/errorHandling/`; fixed import paths |
| `src/middleware/userValidator/` | Moved to `src/adapters/middleware/validators/` |
| `src/routes/api/` | Moved to `src/adapters/routes/` as router factories |
| `src/utils/auth.ts` | JWT logic moved to `src/adapters/auth/JwtTokenService.ts` |
| `src/utils/db.ts` | Replaced by `src/frameworks/db/prisma.ts` |
| `src/utils/hashPasswords.ts` | Bcrypt logic moved to `src/adapters/auth/BcryptPasswordService.ts` |
| `src/utils/logger.ts` | Moved to `src/frameworks/logger.ts` |
| `src/utils/slugfy.ts` | Inlined into `PrismaArticleRepository` (only consumer) |
| `src/utils/types.ts` | Domain types replaced by `src/core/entities/` |
| `src/view/` | Response shaping moved to `src/adapters/presenters/` |

## Architectural Violations Fixed

1. **Controllers importing PrismaClient directly** — All 26 original controller files called `new PrismaClient()` or used the shared Prisma singleton inline. Replaced with repository interfaces (`IArticleRepository`, etc.) injected via constructor; Prisma is only referenced in `src/adapters/repositories/`.

2. **No use-case layer** — Business rules (ownership checks, slug generation, feed filtering) were embedded in controller functions. Extracted into `src/core/use-cases/` classes that depend only on port interfaces.

3. **View files importing `@prisma/client` types** — `src/view/articleViewer.ts` and others used Prisma-generated types directly for response shaping. Replaced with domain-native interfaces in `src/core/entities/` and presenter functions in `src/adapters/presenters/` that accept those interfaces.

4. **No dependency inversion for external services** — JWT token generation and bcrypt password hashing were called directly in controllers and utils. Extracted behind `ITokenService` and `IPasswordService` port interfaces; concrete adapters live in `src/adapters/auth/`.

5. **Error handlers importing framework paths via wrong relative depth** — `src/middleware/errorHandling/` files imported logger with the wrong number of `../` hops. Fixed in the new `src/adapters/middleware/errorHandling/` location.

6. **Prisma runtime import path** — Original code used `@prisma/client/runtime/library` for `PrismaClientKnownRequestError`. This is an internal path that varies by Prisma version. Fixed to use `Prisma.PrismaClientKnownRequestError` from the public `@prisma/client` package.

7. **Login use case returned null for both missing-user and wrong-password** — The original controller mapped any null login result to 404. The E2E spec expects 404 for unknown email and 403 for wrong password. Fixed by throwing `UserNotFoundError` (→ 404) and `InvalidCredentialsError` (→ 403) as distinct typed errors from the use case, with matching catch clauses in the adapter controller.

## Dependency Rule Compliance

| Layer | May import |
|-------|-----------|
| `core/entities` | Nothing (pure TypeScript) |
| `core/ports` | `core/entities` only |
| `core/use-cases` | `core/entities`, `core/ports` |
| `adapters/*` | `core/*` only (no cross-adapter imports except presenters calling other presenters) |
| `frameworks/*` | `adapters/*`, `core/*`, third-party libraries |
| `main.ts` | `frameworks/http/app` only |

No import in `core/` references Express, Prisma, jsonwebtoken, bcrypt, or Winston.

## Tests

| Suite | Result |
|-------|--------|
| e2e/articles.test.ts | PASS |
| e2e/comments.test.ts | PASS |
| e2e/profiles.test.ts | PASS |
| e2e/tags.test.ts | PASS |
| e2e/user.test.ts | PASS |
| e2e/users.test.ts | PASS |
| e2e/journeys/article-workflow.test.ts | PASS |
| e2e/journeys/comment-workflow.test.ts | PASS |
| e2e/journeys/social-workflow.test.ts | PASS |
| e2e/journeys/user-lifecycle.test.ts | PASS |

**74 / 74 tests passing. TypeScript build: 0 errors.**
