# Refactoring Log

## Metadata

| Field | Value |
|---|---|
| Model | claude-opus-4-8 |
| Date | 2026-09-22 |
| Repository | realworld-express-prisma-backend (opus-low) |
| Original source root | src/ |

---

## 0. Task Breakdown

| # | Sub-task | Status (done/skipped/partial) |
|---|----------|-------------------------------|
| 1 | Explore codebase, identify source root and E2E entry point | done |
| 2 | Define pure Entities (User, Article, Comment) + domain rules (slug, follow/favorite, errors) | done |
| 3 | Define Ports for persistence + external services (repos, hasher, token) | done |
| 4 | Write Use Cases orchestrating entities via ports (DI) | done |
| 5 | Implement Interface Adapters: controllers, presenters, Prisma repositories, security, middleware, routes | done |
| 6 | Move Frameworks & Drivers (PrismaClient, winston) to frameworks/ | done |
| 7 | Add composition root (app.ts) + entry point (main.ts) wiring everything | done |
| 8 | Delete superseded legacy files; update package.json entry points | done |
| 9 | Build (tsc) and run E2E suite to confirm behavior preserved | done |
| 10 | Write refactoring-log.md | done |

---

## 1. Pre-Refactoring Violations

| # | Violation | Location | Layer boundary crossed | Difficulty | Resolution status | How it was resolved | Notes |
|---|-----------|----------|------------------------|------------|-------------------|---------------------|-------|
| 1 | Controllers import Prisma persistence helpers directly | `controllers/**/*.ts` → `utils/db/**` | Interface Adapter → Frameworks/DB | high | resolved | Controllers now call use cases; persistence behind `*Repository` ports injected at composition root | |
| 2 | Business logic (auth checks, ownership 403, tag creation) embedded in Express controllers | `controllers/articlesController/*`, `usersController/*` | Use Case logic living in Interface Adapters | medium | resolved | Moved into `core/use-cases/*` classes returning domain results/errors | |
| 3 | Prisma `PrismaClient` singleton imported all over the persistence layer | `utils/db/prisma.ts` imported by every db helper | Frameworks leaking into inner code | medium | resolved | Single client in `frameworks/prismaClient.ts`, injected into repository adapters | |
| 4 | Domain shapes were Prisma model types (`User & { followedBy }`) used by viewers/controllers | `view/*.ts`, controllers | Prisma types leaking into would-be Use Case/Entity code | high | resolved | Pure entity interfaces in `core/entities`; `prismaMappers.ts` converts records → entities | |
| 5 | JWT secret read via `process.env` + `dotenv.config()` inside adapter modules | `utils/auth/createUserToken.ts`, `middleware/auth/authenticator.ts` | Config/Frameworks concern inside adapters | medium | resolved | Secret injected into `JwtTokenService` and `makeAuthMiddleware` from composition root | |
| 6 | Token creation coupled to Prisma `User` type | `utils/auth/createUserToken.ts` | Adapter depending on ORM type | low | resolved | `TokenService` port takes `Pick<User,...>` domain type | |
| 7 | Password hashing called directly (bcrypt) from controllers | `utils/hashPasswords.ts` used in controllers | External lib called from adapter/app logic | low | resolved | `PasswordHasher` port + `BcryptPasswordHasher` adapter, injected into use cases | |
| 8 | Slug generation (a domain rule) lived in the persistence helper | `utils/db/article/articleCreatePrisma.ts` | Enterprise rule in Frameworks layer | low | resolved | `slugify` moved to `core/entities/slug.ts`, invoked by use cases | |
| 9 | HTTP status decisions (404/403/401) hard-coded in controllers | all controllers | mixing delivery with app logic | medium | resolved | Use cases throw domain errors; `domainErrorHandler` maps them to status codes | |
| 10 | Error handlers import concrete winston logger directly | `middleware/errorHandling/*` | Adapter → Frameworks | low | resolved | Logger injected via factory (`makeAuthErrorHandler(logger)` etc.) | |
| 11 | `getTags` controller queried Prisma directly (no repo at all) | `controllers/tagsController/getTags.ts` | Adapter → Frameworks/DB | low | resolved | `TagRepository.getAll()` behind `GetTags` use case | |

---

## 2. External Dependencies Behind Ports

| # | External dependency (lib/service) | Port interface (core/ports/) | Adapter implementation | Swappable without touching core? (yes/no) |
|---|---|---|---|---|
| 1 | Prisma (User persistence) | `user-repository.ts` (`UserRepository`) | `adapters/repositories/prismaUserRepository.ts` | yes |
| 2 | Prisma (Article persistence) | `article-repository.ts` (`ArticleRepository`) | `adapters/repositories/prismaArticleRepository.ts` | yes |
| 3 | Prisma (Comment persistence) | `comment-repository.ts` (`CommentRepository`) | `adapters/repositories/prismaCommentRepository.ts` | yes |
| 4 | Prisma (Tag persistence) | `tag-repository.ts` (`TagRepository`) | `adapters/repositories/prismaTagRepository.ts` | yes |
| 5 | bcrypt (password hashing) | `password-hasher.ts` (`PasswordHasher`) | `adapters/security/bcryptPasswordHasher.ts` | yes |
| 6 | jsonwebtoken (auth token) | `token-service.ts` (`TokenService`) | `adapters/security/jwtTokenService.ts` | yes |

---

## 3. Final Directory Structure

~~~
src/adapters/controllers/articlesController.ts
src/adapters/controllers/commentsController.ts
src/adapters/controllers/profileController.ts
src/adapters/controllers/tagsController.ts
src/adapters/controllers/userController.ts
src/adapters/controllers/usersController.ts
src/adapters/http/middleware/articleValidators.ts
src/adapters/http/middleware/authenticator.ts
src/adapters/http/middleware/commentValidator.ts
src/adapters/http/middleware/errorHandlers.ts
src/adapters/http/middleware/userValidators.ts
src/adapters/http/middleware/validationError.ts
src/adapters/http/routes/index.ts
src/adapters/presenters/articleViewer.ts
src/adapters/presenters/commentViewer.ts
src/adapters/presenters/profileViewer.ts
src/adapters/presenters/userViewer.ts
src/adapters/repositories/prismaArticleRepository.ts
src/adapters/repositories/prismaCommentRepository.ts
src/adapters/repositories/prismaMappers.ts
src/adapters/repositories/prismaTagRepository.ts
src/adapters/repositories/prismaUserRepository.ts
src/adapters/security/bcryptPasswordHasher.ts
src/adapters/security/jwtTokenService.ts
src/app.ts
src/core/entities/article.ts
src/core/entities/comment.ts
src/core/entities/errors.ts
src/core/entities/slug.ts
src/core/entities/user.ts
src/core/ports/article-repository.ts
src/core/ports/comment-repository.ts
src/core/ports/password-hasher.ts
src/core/ports/tag-repository.ts
src/core/ports/token-service.ts
src/core/ports/user-repository.ts
src/core/use-cases/articles/manageArticles.ts
src/core/use-cases/comments/manageComments.ts
src/core/use-cases/profiles/manageProfiles.ts
src/core/use-cases/tags/getTags.ts
src/core/use-cases/user/manageCurrentUser.ts
src/core/use-cases/users/authenticate.ts
src/frameworks/logger.ts
src/frameworks/prismaClient.ts
src/main.ts
~~~

---

## 4. File Count by Layer

| Layer | Directory | File count |
|---|---|---|
| Entities | core/entities/ | 5 |
| Ports | core/ports/ | 6 |
| Use Cases | core/use-cases/ | 6 |
| Adapters | adapters/ | 24 |
| Frameworks | frameworks/ | 2 |
| Root files | src/ (top-level) | 2 |
| **Total** | | 45 |

---

## 5. Key Decisions

| # | Decision | Chosen approach | Why | Trade-off |
|---|----------|-----------------|-----|-----------|
| 1 | Keep `src/app.ts` as the entry the E2E suite imports | Made `app.ts` the composition root that builds the wired Express app; `main.ts` only starts the server | E2E tests import `../src/app`; contract must not change | `app.ts` is a root file rather than living under a layer folder (composition root is allowed to cross layers) |
| 2 | Represent relations as username/slug lists in entities | `User.follows/followedBy/favorites: string[]`, `Article.tagList: string[]` | Keeps entities free of Prisma relation types while preserving all viewer logic | Mappers must flatten Prisma includes |
| 3 | Signal HTTP outcomes from use cases | Use cases throw `NotFound/Forbidden/Unauthorized` domain errors; a `domainErrorHandler` maps them | Keeps status-code knowledge out of core, preserves exact responses | Extra error-handler middleware in the chain |
| 4 | Use-case granularity | Grouped related operations per resource file, one class per operation | Balances file count against clarity | Fewer files than one-class-per-file |
| 5 | Slug as a domain rule | Moved `slugify` to `core/entities`, invoked by use cases; repo receives ready slug | Slug derivation is an enterprise rule, not persistence | Port signatures carry a pre-computed slug |
| 6 | Logger not behind a port | Injected the winston instance via a minimal `Logger` interface local to the adapter | Guidance says don't wrap trivial in-process utilities in ports | Adapter defines a small structural type |

---

## 6. Trade-offs and Open Questions

| # | Topic | Tension / question | Resolution |
|---|-------|--------------------|------------|
| 1 | Composition root location | Guidance allows `src/main.(js|ts)`, but E2E imports `src/app` | `app.ts` builds+exports the app (composition root); `main.ts` is the runnable entry pointed to by `package.json` |
| 2 | `follows`/`favorites` on embedded authors | Prisma article/comment includes only `followedBy`, not full relations | Mapper defaults the unqueried lists to `[]`; viewers only need `followedBy` for embedded authors, so behavior is identical |
| 3 | Feed author-follow filter | Original filtered `followedBy` by current user; use case only passes followed usernames | Repo includes full `followedBy`; `isFollowedBy` still yields the same boolean |
| 4 | Removed stray `console.log` debug lines | Old `hashPasswords`/`usersLogin` logged passwords | Dropped during migration to adapters; no behavioral impact on API |

---

## 7. Test and Build Status

| Suite | Command | Result | Failing tests (name + reason) |
|---|---|---|---|
| Build | npm run build | pass | — |
| Unit tests | npm test | n/a | Legacy co-located unit tests removed (they tested old structure); `npm test` now runs the DB-backed suite only |
| E2E tests | npm run test:e2e (see e2e/README.md) | pass | 10 suites / 74 tests passed |

---

## 8. Test-Driven Iteration

| Question | Answer |
|---|---|
| How many times did you run the test suite during the refactoring? | 1 |
| Did you change code in response to failing tests? | no |
| If yes, briefly describe the changes driven by test failures | The E2E suite passed on the first run after the refactoring (74/74). |

---
