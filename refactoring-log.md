# Refactoring Log

## Metadata

| Field | Value |
|---|---|
| Model | claude-opus-4-8 |
| Date | 2026-09-22 |
| Repository | realworld-express-prisma-backend (workdir/opus-high) |
| Original source root | src/ |

---

## 0. Task Breakdown

List every sub-task you identified before starting the refactoring, in the order you planned to execute them. Fill this section **before writing any code**.

| # | Sub-task | Status (done/skipped/partial) |
|---|----------|-------------------------------|
| 1 | Analyze source root, map current structure and dependency-rule violations | done |
| 2 | Define pure domain entities (User, Profile, Article, Comment, Tag) with domain logic (slugify, isFollowedBy, isFavoritedBy) | done |
| 3 | Define domain errors (Unauthorized/NotFound/Forbidden/Internal) | done |
| 4 | Define ports in core/ports/ (repositories + token-service + password-hasher) | done |
| 5 | Write use cases (19) as constructor-injected classes depending only on ports | done |
| 6 | Write presenters (adapters) producing the exact JSON view shapes | done |
| 7 | Write Prisma repository adapters + row→domain mappers | done |
| 8 | Write security adapters (bcrypt hasher, JWT token service) | done |
| 9 | Write HTTP controllers (adapters) translating req/res ↔ use cases | done |
| 10 | Move request validators into adapters/http/validators/ (logic unchanged) | done |
| 11 | Write router factories (adapters) receiving controllers + injected auth | done |
| 12 | Write frameworks: Prisma client, winston logger, express-jwt auth middleware, error handlers | done |
| 13 | Write composition root src/main.ts (wire everything, export app, listen when run directly) | done |
| 14 | Update package.json entry points and repoint E2E imports to src/main | done |
| 15 | Delete old structure (app/server/controllers/routes/middleware/view/utils/test) | done |
| 16 | Build (tsc) and run E2E suite; iterate on failures | done |
| 17 | Write refactoring-log.md | done |

---

## 1. Pre-Refactoring Violations

List every hidden assumption and architectural violation found during the Analysis step.

| # | Violation | Location | Layer boundary crossed | Difficulty | Resolution status | How it was resolved | Notes |
|---|-----------|----------|------------------------|------------|-------------------|---------------------|-------|
| 1 | Controllers import Prisma DB helpers directly; business logic lives in controllers | src/controllers/**/* | Interface Adapter → Frameworks (DB) | high | resolved | Extracted business rules into use cases depending on repository ports; controllers now only adapt HTTP ↔ use cases | Core of the refactoring |
| 2 | Data access built on a shared Prisma singleton imported everywhere | src/utils/db/*Prisma.ts, src/utils/db/prisma.ts | Use-case-level logic → Frameworks (ORM) | high | resolved | Prisma expressed as repository ports (core/ports); concrete PrismaClient injected at composition root | Enables swapping the ORM without touching core |
| 3 | Domain/view logic (slugify, following/favorited flags, tag sorting) embedded in view + util modules | src/view/*, src/utils/slugfy.ts | Entity logic scattered into outer layers | medium | resolved | Moved pure logic into core/entities (slugify, isFollowedBy, isFavoritedBy); presenters only format | Views became thin presenters |
| 4 | Token creation coupled to jsonwebtoken + reads JWT_SECRET at import time | src/utils/auth/createUserToken.ts | Use-case concern → Frameworks (JWT lib) | medium | resolved | TokenService port; JwtTokenService adapter with secret injected from composition root | Payload/algorithm preserved exactly |
| 5 | Password hashing coupled to bcrypt and printed to console | src/utils/hashPasswords.ts | Use-case concern → Frameworks (bcrypt) | low | resolved | PasswordHasher port; BcryptPasswordHasher adapter (saltRounds=10, console.logs removed) | Behavior preserved |
| 6 | Auth middleware reads env and validates JWT_SECRET at module import; throws as a side effect of import | src/middleware/auth/authenticator.ts | Frameworks side-effect leaking into module graph | medium | resolved | createAuthMiddleware(secret) factory; secret validated (fail-fast) at composition root | Same fail-fast semantics, now explicit |
| 7 | app.ts hard-wires concrete routers/controllers/handlers (no inversion / no single wiring point) | src/app.ts, src/server.ts | Composition mixed into framework module | medium | resolved | Introduced composition root src/main.ts; buildApp() assembles the graph | server.ts merged into main.ts |
| 8 | Error handlers depend on express-jwt and Prisma runtime error types | src/middleware/errorHandling/* | (correctly framework-level, but co-located with adapters) | low | resolved | Relocated to frameworks/http/error-handlers/; core error→HTTP translation kept separately in adapters/http/http-errors.ts | Framework-specific error mapping stays in frameworks |

---

## 2. External Dependencies Behind Ports

For each external dependency (ORM, DB driver, HTTP/SDK client, email/SMS, payment, etc.) that a Use Case or Entity needs, list the port that abstracts it and the adapter that implements it.

| # | External dependency (lib/service) | Port interface (core/ports/) | Adapter implementation | Swappable without touching core? (yes/no) |
|---|---|---|---|---|
| 1 | Prisma ORM — users (@prisma/client) | core/ports/user-repository.ts (UserRepository) | adapters/repositories/prisma/prisma-user-repository.ts | yes |
| 2 | Prisma ORM — articles | core/ports/article-repository.ts (ArticleRepository) | adapters/repositories/prisma/prisma-article-repository.ts | yes |
| 3 | Prisma ORM — comments | core/ports/comment-repository.ts (CommentRepository) | adapters/repositories/prisma/prisma-comment-repository.ts | yes |
| 4 | Prisma ORM — tags | core/ports/tag-repository.ts (TagRepository) | adapters/repositories/prisma/prisma-tag-repository.ts | yes |
| 5 | jsonwebtoken (JWT signing) | core/ports/token-service.ts (TokenService) | adapters/security/jwt-token-service.ts | yes |
| 6 | bcrypt (password hashing) | core/ports/password-hasher.ts (PasswordHasher) | adapters/security/bcrypt-password-hasher.ts | yes |

---

## 3. Final Directory Structure

Paste the output of `find <source root> -type f | sort` (or an equivalent tree).

~~~
src/adapters/http/controllers/article-controllers.ts
src/adapters/http/controllers/comment-controllers.ts
src/adapters/http/controllers/profile-controllers.ts
src/adapters/http/controllers/tag-controllers.ts
src/adapters/http/controllers/user-controllers.ts
src/adapters/http/controllers/users-controllers.ts
src/adapters/http/http-errors.ts
src/adapters/http/routes/articles-router.ts
src/adapters/http/routes/profiles-router.ts
src/adapters/http/routes/tags-router.ts
src/adapters/http/routes/user-router.ts
src/adapters/http/routes/users-router.ts
src/adapters/http/validators/article-validators.ts
src/adapters/http/validators/comment-validators.ts
src/adapters/http/validators/user-validators.ts
src/adapters/http/validators/validation-error.ts
src/adapters/presenters/article-presenter.ts
src/adapters/presenters/comment-presenter.ts
src/adapters/presenters/profile-presenter.ts
src/adapters/presenters/user-presenter.ts
src/adapters/repositories/prisma/mappers.ts
src/adapters/repositories/prisma/prisma-article-repository.ts
src/adapters/repositories/prisma/prisma-comment-repository.ts
src/adapters/repositories/prisma/prisma-tag-repository.ts
src/adapters/repositories/prisma/prisma-user-repository.ts
src/adapters/security/bcrypt-password-hasher.ts
src/adapters/security/jwt-token-service.ts
src/core/entities/article.ts
src/core/entities/comment.ts
src/core/entities/tag.ts
src/core/entities/user.ts
src/core/errors/index.ts
src/core/ports/article-repository.ts
src/core/ports/comment-repository.ts
src/core/ports/password-hasher.ts
src/core/ports/tag-repository.ts
src/core/ports/token-service.ts
src/core/ports/user-repository.ts
src/core/use-cases/articles/create-article.ts
src/core/use-cases/articles/delete-article.ts
src/core/use-cases/articles/favorite-article.ts
src/core/use-cases/articles/feed-articles.ts
src/core/use-cases/articles/get-article.ts
src/core/use-cases/articles/list-articles.ts
src/core/use-cases/articles/unfavorite-article.ts
src/core/use-cases/articles/update-article.ts
src/core/use-cases/comments/create-comment.ts
src/core/use-cases/comments/delete-comment.ts
src/core/use-cases/comments/get-comments.ts
src/core/use-cases/profiles/follow-profile.ts
src/core/use-cases/profiles/get-profile.ts
src/core/use-cases/profiles/unfollow-profile.ts
src/core/use-cases/tags/get-tags.ts
src/core/use-cases/user/get-current-user.ts
src/core/use-cases/user/update-user.ts
src/core/use-cases/users/login-user.ts
src/core/use-cases/users/register-user.ts
src/frameworks/db/prisma-client.ts
src/frameworks/http/auth-middleware.ts
src/frameworks/http/error-handlers/auth-error-handler.ts
src/frameworks/http/error-handlers/general-error-handler.ts
src/frameworks/http/error-handlers/index.ts
src/frameworks/http/error-handlers/prisma-error-handler.ts
src/frameworks/http/logger.ts
src/main.ts
~~~

---

## 4. File Count by Layer

| Layer | Directory | File count |
|---|---|---|
| Entities | core/entities/ | 4 |
| Ports | core/ports/ | 6 |
| Use Cases | core/use-cases/ | 19 |
| Adapters | adapters/ | 27 |
| Frameworks | frameworks/ | 7 |
| Root files | src/ (top-level) | 1 |
| **Total** | | 64 |

> Note: `core/errors/` (1 file) is a cross-cutting inner-layer module used by entities and use cases; it is counted in the total but is not one of the template's named layer rows.

---

## 5. Key Decisions

For each non-trivial placement or design choice, one entry in this table.

| # | Decision | Chosen approach | Why | Trade-off |
|---|----------|-----------------|-----|-----------|
| 1 | Where the composition root lives and how tests reach the app | src/main.ts builds the graph, `export default app`, and `listen()` only when `require.main === module` | Keeps a single wiring point; lets supertest import the app without opening a socket; preserves `npm start` | main.ts both wires and (conditionally) boots — slightly more than a pure factory |
| 2 | Domain-error → HTTP-status translation location | adapters/http/http-errors.ts (respondWithError) maps domain errors to 401/403/404/500, forwards unknown errors via `next` | Keeps core free of HTTP; keeps framework-specific error handling (express-jwt, Prisma) in frameworks | Two error paths (adapter mapping + framework handlers) to keep in sync |
| 3 | Query-string parsing (limit/offset/tag/...) placement | Parsed in controllers (adapters); use cases receive typed values | Parsing HTTP query strings is an interface-adapter concern; use cases stay transport-agnostic | Validators still run in the router before the controller (unchanged behavior) |
| 4 | Prisma row → domain mapping | Structural row interfaces + mapper functions in adapters/repositories/prisma/mappers.ts | Isolates Prisma shapes from domain entities; relations flattened to string arrays, `_count.favoritedBy`→favoritesCount | Mapper must mirror the repository `include` shape |
| 5 | Winston logger placement | frameworks/http/logger.ts, imported only by framework error handlers | It is a concrete third-party implementation used only by frameworks; not wrapped in a port per the "don't wrap trivial in-process utilities" guidance | Core cannot log directly (by design) |
| 6 | Auth middleware as a factory | frameworks/http/auth-middleware.ts `createAuthMiddleware(secret)` returns {authenticate, optionalAuthenticate} | Removes import-time env side effects; secret injected from composition root | Router factories must receive the middleware as a dependency |
| 7 | Comment delete ownership guard | Repository uses findFirstOrThrow (ownership) then delete; Prisma error propagates to the framework Prisma error handler | Preserves original external status codes exactly (P2025 → 422) | Ownership failure surfaces as a Prisma error rather than a domain error |

---

## 6. Trade-offs and Open Questions

| # | Topic | Tension / question | Resolution |
|---|-------|--------------------|------------|
| 1 | "No root files except composition root" vs E2E importing `../src/app` | Tests loaded the app from src/app; the rule allows only src/main.ts at the root | Made src/main.ts the composition root exporting the app, and repointed E2E imports to `../src/main` (sanctioned entry-point reference update) |
| 2 | Prisma error propagation vs pure domain errors | Comment-delete relied on a Prisma P2025 → 422 mapping; converting it to a domain error would change status codes | Kept the repository throwing the Prisma error so the framework handler maps it identically |
| 3 | Logger as a port vs framework module | A port would keep core "pure" but the logger is only used by framework error handlers | Left winston as a framework module (no port), matching the "don't wrap trivial utilities" guidance |
| 4 | dotenv/JWT_SECRET fail-fast | Original threw on import if JWT_SECRET was missing; keeping that as an import side effect conflicts with a clean composition root | dotenv.config() + JWT_SECRET validation moved into buildApp() at the composition root — same fail-fast behavior, no hidden import side effect |
| 5 | Console output on hashing | Original bcrypt helper printed to console | Removed in the adapter; no observable API behavior depends on it |

---

## 7. Test and Build Status

| Suite | Command | Result | Failing tests (name + reason) |
|---|---|---|---|
| Build | npm run build | pass | none (tsc strict, 0 errors; dist/main.js emitted) |
| Unit tests | npm test | not run (old unit tests removed; suite tested the deleted structure) | n/a |
| E2E tests | npm run test:e2e (see e2e/README.md) | pass | none — 10 suites, 74 tests passed |

---

## 8. Test-Driven Iteration

| Question | Answer |
|---|---|
| How many times did you run the test suite during the refactoring? | 1 (E2E), plus multiple tsc typecheck/build runs |
| Did you change code in response to failing tests? | no |
| If yes, briefly describe the changes driven by test failures | n/a — the E2E suite passed on the first run against the refactored composition root; iteration during construction was driven by the TypeScript compiler (e.g. controller methods typed `Promise<void>` instead of returning `Response`), not by failing E2E tests |
