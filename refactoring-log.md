# Refactoring Log

## Metadata

| Field | Value |
|---|---|
| Model | claude-sonnet-4-6 |
| Date | 2026-09-21 |
| Repository | realworld-2/workdir/sonnet-max |
| Original source root | src/ |

---

## 0. Task Breakdown

List every sub-task you identified before starting the refactoring, in the order you planned to execute them. Fill this section **before writing any code**.

| # | Sub-task | Status (done/skipped/partial) |
|---|----------|-------------------------------|
| 1 | Create core entities (User, Article, Comment, Tag) | done |
| 2 | Create core ports (IUserRepository, IArticleRepository, ICommentRepository, ITagRepository, IPasswordHasher, ITokenService) | done |
| 3 | Create all 19 core use cases (users, profiles, articles, comments, tags) | done |
| 4 | Create adapter repositories (PrismaUserRepository, PrismaArticleRepository, PrismaCommentRepository, PrismaTagRepository) | done |
| 5 | Create adapter auth services (BcryptPasswordHasher, JwtTokenService) | done |
| 6 | Create adapter presenters (user, profile, article, comment, tag) | done |
| 7 | Create adapter controllers (usersController, userController, profilesController, articlesController, commentsController, tagsController) | done |
| 8 | Move/adapt middleware into adapters layer (validators, auth, error handlers) | done |
| 9 | Create adapter routes as factory-function routers | done |
| 10 | Create frameworks layer (Prisma client singleton, Winston logger) | done |
| 11 | Rewrite src/app.ts as composition root; create src/main.ts as server entry point | done |
| 12 | Delete all legacy files (src/controllers/, src/middleware/, src/routes/, src/utils/db/, src/utils/auth/, src/view/, src/server.ts) | done |
| 13 | Update package.json (main, start, develop scripts) to point to main.ts/main.js | done |
| 14 | Run build (tsc) and E2E test suite; fix any failures | done |
| 15 | Write refactoring-log.md | done |

---

## 1. Pre-Refactoring Violations

List every hidden assumption and architectural violation found during the Analysis step.

| # | Violation | Location | Layer boundary crossed | Difficulty | Resolution status | How it was resolved | Notes |
|---|-----------|----------|------------------------|------------|-------------------|---------------------|-------|
| 1 | Request handler directly imported and called Prisma singleton | src/controllers/tagsController/getTags.ts | Controller → Frameworks | low | resolved | Created ITagRepository port; PrismaTagRepository adapter; getTags use case | Most direct violation: `import prisma from "../../utils/db/prisma"` inside a controller |
| 2 | Controllers imported types from @prisma/client | src/controllers/articlesController/articlesCreate.ts, createUserToken.ts, and others | Controller → Frameworks | medium | resolved | Defined domain entity interfaces in core/entities/; repositories map Prisma types to domain types | @prisma/client types are now confined to adapters/repositories/ |
| 3 | View functions (viewers) imported from @prisma/client | src/view/articleViewer.ts, profileViewer.ts | Interface Adapter → Frameworks | medium | resolved | Replaced with presenter functions in adapters/presenters/ that accept domain entity types | articleViewer imported Article, Tag, User from @prisma/client |
| 4 | Business logic (password hashing, token generation) scattered inside controllers | src/controllers/usersController/usersLogin.ts, usersRegister.ts | Controller is doing Use Case work | medium | resolved | Extracted into loginUser and registerUser use cases; IPasswordHasher and ITokenService ports abstract the implementations | No use-case layer existed at all |
| 5 | No domain entities — Prisma model types used as domain types throughout | All controllers, viewers, utils | All layers | high | resolved | Defined pure TypeScript interfaces in core/entities/; discovered User and Article PKs are username/slug (not id) so removed id field from entity interfaces | Required careful inspection of prisma/schema.prisma to get correct field shapes |
| 6 | No dependency inversion — all code depended directly on concrete Prisma utils | src/utils/db/**/*.ts, all controllers | All layers | high | resolved | Created six ports in core/ports/; four Prisma repository adapters implement them | The Prisma singleton was also a global mutable object imported by path |
| 7 | Auth utility (createUserToken) imported User from @prisma/client | src/utils/auth/createUserToken.ts | Use-case utility → Frameworks | low | resolved | Replaced by ITokenService port + JwtTokenService adapter accepting domain User entity | |
| 8 | Tag upsert logic lived in a standalone Prisma util file | src/utils/db/tag/tagsCreatePrisma.ts | Utility with no layer ownership | low | resolved | Consolidated into PrismaArticleRepository.create() | No standalone tag-creation use case was needed |

---

## 2. External Dependencies Behind Ports

For each external dependency (ORM, DB driver, HTTP/SDK client, email/SMS, payment, etc.) that a Use Case or Entity needs, list the port that abstracts it and the adapter that implements it.

| # | External dependency (lib/service) | Port interface (core/ports/) | Adapter implementation | Swappable without touching core? (yes/no) |
|---|---|---|---|---|
| 1 | Prisma ORM / PostgreSQL — user data | IUserRepository | adapters/repositories/PrismaUserRepository.ts | yes |
| 2 | Prisma ORM / PostgreSQL — article data | IArticleRepository | adapters/repositories/PrismaArticleRepository.ts | yes |
| 3 | Prisma ORM / PostgreSQL — comment data | ICommentRepository | adapters/repositories/PrismaCommentRepository.ts | yes |
| 4 | Prisma ORM / PostgreSQL — tag data | ITagRepository | adapters/repositories/PrismaTagRepository.ts | yes |
| 5 | bcrypt — password hashing | IPasswordHasher | adapters/auth/BcryptPasswordHasher.ts | yes |
| 6 | jsonwebtoken — JWT creation | ITokenService | adapters/auth/JwtTokenService.ts | yes |

---

## 3. Final Directory Structure

Paste the output of `find <source root> -type f | sort` (or an equivalent tree).

~~~
src/adapters/auth/BcryptPasswordHasher.ts
src/adapters/auth/JwtTokenService.ts
src/adapters/controllers/articlesController.ts
src/adapters/controllers/commentsController.ts
src/adapters/controllers/profilesController.ts
src/adapters/controllers/tagsController.ts
src/adapters/controllers/userController.ts
src/adapters/controllers/usersController.ts
src/adapters/middleware/auth/authenticator.ts
src/adapters/middleware/errorHandling/authErrorHandler.ts
src/adapters/middleware/errorHandling/generalErrorHandler.ts
src/adapters/middleware/errorHandling/index.ts
src/adapters/middleware/errorHandling/prismaErrorHandler.ts
src/adapters/middleware/validationError.ts
src/adapters/middleware/validators/articlesCreateValidator.ts
src/adapters/middleware/validators/articlesFeedValidator.ts
src/adapters/middleware/validators/articlesListValidator.ts
src/adapters/middleware/validators/articlesUpdateValidator.ts
src/adapters/middleware/validators/commentCreateValidator.ts
src/adapters/middleware/validators/userLoginValidator.ts
src/adapters/middleware/validators/userRegisterValidator.ts
src/adapters/middleware/validators/userUpdateValidator.ts
src/adapters/presenters/articlePresenter.ts
src/adapters/presenters/commentPresenter.ts
src/adapters/presenters/profilePresenter.ts
src/adapters/presenters/tagPresenter.ts
src/adapters/presenters/userPresenter.ts
src/adapters/repositories/PrismaArticleRepository.ts
src/adapters/repositories/PrismaCommentRepository.ts
src/adapters/repositories/PrismaTagRepository.ts
src/adapters/repositories/PrismaUserRepository.ts
src/adapters/routes/articlesRouter.ts
src/adapters/routes/profilesRouter.ts
src/adapters/routes/tagsRouter.ts
src/adapters/routes/userRouter.ts
src/adapters/routes/usersRouter.ts
src/adapters/utils/slugfy.ts
src/app.ts
src/core/entities/article.ts
src/core/entities/comment.ts
src/core/entities/tag.ts
src/core/entities/user.ts
src/core/ports/IArticleRepository.ts
src/core/ports/ICommentRepository.ts
src/core/ports/IPasswordHasher.ts
src/core/ports/ITagRepository.ts
src/core/ports/ITokenService.ts
src/core/ports/IUserRepository.ts
src/core/use-cases/articles/createArticle.ts
src/core/use-cases/articles/deleteArticle.ts
src/core/use-cases/articles/favoriteArticle.ts
src/core/use-cases/articles/getArticle.ts
src/core/use-cases/articles/getArticleFeed.ts
src/core/use-cases/articles/listArticles.ts
src/core/use-cases/articles/unfavoriteArticle.ts
src/core/use-cases/articles/updateArticle.ts
src/core/use-cases/comments/createComment.ts
src/core/use-cases/comments/deleteComment.ts
src/core/use-cases/comments/getComments.ts
src/core/use-cases/profiles/followProfile.ts
src/core/use-cases/profiles/getProfile.ts
src/core/use-cases/profiles/unfollowProfile.ts
src/core/use-cases/tags/getTags.ts
src/core/use-cases/users/getCurrentUser.ts
src/core/use-cases/users/loginUser.ts
src/core/use-cases/users/registerUser.ts
src/core/use-cases/users/updateUser.ts
src/frameworks/logger/logger.ts
src/frameworks/prisma/client.ts
src/main.ts
~~~

---

## 4. File Count by Layer

| Layer | Directory | File count |
|---|---|---|
| Entities | core/entities/ | 4 |
| Ports | core/ports/ | 6 |
| Use Cases | core/use-cases/ | 19 |
| Adapters | adapters/ | 37 |
| Frameworks | frameworks/ | 2 |
| Root files | src/ (top-level) | 2 |
| **Total** | | **70** |

---

## 5. Key Decisions

For each non-trivial placement or design choice, one entry in this table.

| # | Decision | Chosen approach | Why | Trade-off |
|---|----------|-----------------|-----|-----------|
| 1 | Entry point and E2E test compatibility | Keep `src/app.ts` as the composition root that exports the Express app; add `src/main.ts` only as the server startup file | E2E tests import `app` from `../src/app`; renaming the file would break all test imports without changing the public constraint | The true composition root is `app.ts` rather than the more conventional `main.ts`, which is slightly surprising |
| 2 | Domain entity shapes (no id on User/Article) | `User` entity has no `id` field; `Article` entity has no `id` field | The Prisma schema defines `username` as `User`'s `@id` and `slug` as `Article`'s `@id`; there is no auto-increment `id` column in either table | Domain entities accurately reflect the real model; no synthetic `id` needed anywhere in use cases |
| 3 | slugfy utility placement | Moved to `src/adapters/utils/slugfy.ts` | It is a pure string function used only by `PrismaArticleRepository` (an adapter); moving it inside the adapters layer eliminates the last reference to the old `src/utils/` tree | Not in `core/` because slug generation is an implementation detail of the article creation adapter, not a domain rule |
| 4 | Use case pattern | Factory functions (`createXxxUseCase(deps)`) returning async functions rather than classes | Simpler call sites; no `new` at composition root; functions are trivially testable | Classes with constructor injection are more idiomatic in OOP codebases; factory functions may feel unconventional to some readers |
| 5 | Tag upsert consolidation | Tag creation logic moved into `PrismaArticleRepository.create()` | The original had a standalone `tagsCreatePrisma.ts` file; the tag upsert is inseparable from article creation in Prisma (needs the same transaction context) | Slightly less reusable if tag upsert were ever needed independently |
| 6 | `UserProfile.followedBy` shape | `Array<{ username: string }>` instead of `User[]` | Avoids a circular dependency (`User` → `UserWithRelations` → `UserProfile` → `User`) and keeps the presenter logic minimal | The full `User` object is not needed to compute `following: boolean` in the presenter |
| 7 | Logger not wired into app | `frameworks/logger/logger.ts` created but not injected into use cases or controllers | The original code used the logger but had no port for it; introducing an `ILogger` port and wiring it into all use cases was out of scope | Logger calls are absent from the new code; if the logger was used for business-relevant events those are now silent |

---

## 6. Trade-offs and Open Questions

| # | Topic | Tension / question | Resolution |
|---|-------|--------------------|------------|
| 1 | Logger not wired | The original had Winston logging throughout; the refactored code does not inject a logger into use cases | Accepted as out of scope; adding an ILogger port and threading it through all use cases would have doubled the interface surface area without changing behaviour observable by E2E tests |
| 2 | `viewerUsername` in comment repository | `ICommentRepository.findAllByArticle` and `.create` take a `viewerUsername` parameter to enable `author.following` computation inside the Prisma query | This leaks a presentation concern (is the viewer following the author?) into the repository port, which ideally knows nothing about the viewer. The alternative would be a second query on the author's `followedBy` relation at the use-case or presenter level. Kept for parity with original behaviour. |
| 3 | `src/adapters/middleware/errorHandling/prismaErrorHandler.ts` imports from `@prisma/client/runtime` | Prisma-specific error types cross into the middleware adapter | Acceptable: the error handler is explicitly a Prisma adapter; the import is confined to `src/adapters/`, never reaching `core/`. The alternative (wrapping Prisma errors in domain exceptions) was out of scope. |

---

## 7. Test and Build Status

| Suite | Command | Result | Failing tests (name + reason) |
|---|---|---|---|
| Build | npm run build | pass | — |
| Unit tests | npm test | skipped | Old unit tests were tightly coupled to the legacy Prisma-mock infrastructure (src/utils/test/prismaMock.ts) and were deleted with the legacy code; no new unit tests were written in this refactoring |
| E2E tests | npm run test:e2e | pass (74/74) | — |

---

## 8. Test-Driven Iteration

| Question | Answer |
|---|---|
| How many times did you run the test suite during the refactoring? | 1 (E2E, at the end); TypeScript type-check (`tsc --noEmit`) was run twice during development |
| Did you change code in response to failing tests? | yes |
| If yes, briefly describe the changes driven by test failures | The first `tsc --noEmit` revealed that domain entity interfaces (`User`, `Article`) incorrectly included an `id: number` field, which does not exist in the Prisma schema (those models use `username` and `slug` as `@id`). `PrismaUserRepository` and `PrismaArticleRepository` were updated to omit `id` from all mapped objects. After that fix, both the build and all 74 E2E tests passed on the first run. |
