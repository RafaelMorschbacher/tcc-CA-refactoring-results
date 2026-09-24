# Clean Architecture Refactoring Log

## 0. Metadata

| Field                | Value                                                                 |
| -------------------- | --------------------------------------------------------------------- |
| Project              | RealWorld backend — Express + Prisma (TypeScript, CommonJS)           |
| Refactoring goal     | Restructure `src/` to conform to Robert C. Martin's Clean Architecture without changing external HTTP behavior |
| Date                 | 2026-09-23                                                            |
| Layers (inner→outer) | `core/entities` → `core/use-cases` (+ `core/ports`) → `adapters` → `frameworks` |
| Composition root     | `src/main.ts`                                                         |
| Entry point          | `src/main.ts` (built to `dist/main.js`)                               |
| Public API           | Unchanged — same routes, payloads, and status codes                   |
| New runtime deps     | None                                                                  |
| Constraints honored  | No public-API change, no new frameworks, dependency-cruiser/SonarQube never invoked |

## 1. Task Breakdown

1. Extract pure domain **entities** (User, Article, Comment, Tag, error taxonomy, `slugify`) with no framework/ORM knowledge.
2. Define narrow **ports** in `core/ports` for every external service the domain uses (persistence, hashing, tokens).
3. Move business rules into **use cases** — one class per operation, constructor-injected ports, throwing domain errors.
4. Rebuild the **interface adapters**: HTTP controllers, presenters (views), request validators, error-handling middleware, routers, and Prisma repository implementations + row→domain mappers.
5. Place concrete **frameworks & drivers** (Prisma client, bcrypt, JWT, express-jwt auth, winston, dotenv config, Express app assembly) in `src/frameworks`.
6. Wire everything in a single **composition root** (`src/main.ts`) and expose the Express `app` as the default export.
7. Repoint the **entry point** (`package.json` scripts) and the **E2E suite** at `src/main`.
8. Delete all superseded files so nothing remains in the source root outside the layer folders.
9. Verify with `tsc` (build) and the E2E suite; document decisions and trade-offs.

## 2. Pre-Refactoring Violations

The baseline had dependencies pointing **outward** (business logic → infrastructure):

- **Controllers coupled to the ORM.** `controllers/*` imported concrete Prisma helpers directly (e.g. `articlesController` → `utils/db/article/articleCreatePrisma`, `utils/db/user/userGetPrisma`). HTTP handlers *were* the business logic and *were* the data-access code.
- **No domain model.** Prisma-generated types were used as the domain everywhere (e.g. `createUserToken(user: User)` imported `User` from `@prisma/client`). There were no framework-independent entities.
- **Business rules embedded in Express handlers.** Authorization (`return res.sendStatus(401)`), ownership checks (`403`), missing-resource handling (`404`), and the favorite/unfavorite re-fetch invariant lived inside controllers, mixing transport with policy.
- **Concrete infrastructure with no abstraction.** `utils/hashPasswords` called `bcrypt` directly; `utils/auth/createUserToken` called `jsonwebtoken` directly; `utils/db/prisma` exported a shared `PrismaClient` singleton imported by `tagsController` and every db helper. None were swappable.
- **Configuration scattered.** `dotenv.config()` and `process.env.JWT_SECRET` reads were duplicated across `middleware/auth` and `utils/auth`.
- **Presentation computed from ORM rows.** `view/*` mapped Prisma entities to wire payloads.
- **No dependency inversion.** `app.ts` → routers → controllers → db helpers/views formed a static import chain of concretions; nothing was injected.

## 3. External Dependencies Behind Ports

| External dependency        | Port (in `core/ports`)                          | Concrete adapter / instance                                  | Layer                |
| -------------------------- | ----------------------------------------------- | ------------------------------------------------------------ | -------------------- |
| `@prisma/client` (ORM/DB)  | `UserRepository`, `ArticleRepository`, `CommentRepository`, `TagRepository` | `Prisma{User,Article,Comment,Tag}Repository` + `prismaMappers` | adapters             |
| Prisma `PrismaClient`      | (injected instance)                             | `frameworks/prisma/prismaClient.ts`                          | frameworks           |
| `bcrypt`                   | `PasswordHasher`                                | `frameworks/security/BcryptPasswordHasher.ts`                | frameworks           |
| `jsonwebtoken`             | `TokenService`                                  | `frameworks/security/JwtTokenService.ts`                     | frameworks           |
| `express-jwt` (auth)       | `AuthMiddleware` (adapter interface)            | `frameworks/http/authentication.ts`                          | frameworks           |
| `express` (delivery)       | — (delivery mechanism used by adapters)         | `frameworks/http/createApp.ts` assembles the app             | adapters + frameworks |
| `dotenv` (config)          | —                                               | `frameworks/config/env.ts`                                   | frameworks           |
| `winston` (logging)        | **Not a port** — narrow `Logger` interface only | `frameworks/logging/logger.ts`, injected into error handlers | frameworks           |

Loggers are deliberately **not** wrapped in a core port: logging is a cross-cutting, in-process utility rather than an external service the domain depends on. Adapters that need it accept the narrow `adapters/logging/Logger` interface, and the composition root injects the winston instance. (No email/notification dependency exists in this project.)

## 4. Final Directory Structure

```
src/
├── main.ts                        # composition root (only file in the source root)
├── core/
│   ├── entities/                  # pure domain: user, article, comment, tag, errors, slug
│   ├── ports/                     # UserRepository, ArticleRepository, CommentRepository,
│   │                              #   TagRepository, PasswordHasher, TokenService
│   └── use-cases/
│       ├── user/                  # RegisterUser, LoginUser, GetCurrentUser, UpdateUser
│       ├── profile/               # GetProfile, FollowProfile, UnfollowProfile
│       ├── article/               # Create/Get/List/Feed/Update/Delete/Favorite/Unfavorite
│       ├── comment/               # CreateComment, GetComments, DeleteComment
│       └── tag/                   # GetTags
├── adapters/
│   ├── http/
│   │   ├── controllers/           # users, user, profile, articles, comments, tags
│   │   ├── presenters/            # userView, profileView, articleView, commentView, tagView
│   │   ├── middleware/
│   │   │   ├── validators/        # user/article/comment validators + ValidationError
│   │   │   └── errorHandlers/     # auth, domain, prisma, general
│   │   └── routes/                # per-resource router factories + AuthMiddleware type
│   ├── repositories/              # Prisma repositories + prismaMappers
│   └── logging/                   # Logger interface (structural, injected)
└── frameworks/
    ├── config/                    # env (dotenv)
    ├── http/                      # createApp, authentication (express-jwt)
    ├── logging/                   # winston logger
    ├── prisma/                    # PrismaClient instance
    └── security/                  # BcryptPasswordHasher, JwtTokenService
```

The Dependency Rule was verified: `core/entities` imports only other entities; `core/` imports no framework/ORM library; `adapters/` never imports from `frameworks/` (concretions are injected at runtime).

## 5. File Count by Layer

| Layer                         | `.ts` files |
| ----------------------------- | ----------- |
| `core/entities`               | 6           |
| `core/ports`                  | 6           |
| `core/use-cases`              | 19          |
| `adapters`                    | 31          |
| `frameworks`                  | 7           |
| source root (`main.ts`)       | 1           |
| **Total**                     | **70**      |

## 6. Key Decisions

- **Composition root as the only wiring site.** `src/main.ts` is the single place that references every layer; it instantiates concretions, injects them inward through ports, builds controllers/routers, and assembles the Express app.
- **Repositories depend on the Prisma *type* only.** `Prisma*Repository` use `import type { PrismaClient }` and receive the live client via constructor injection, so the adapter compiles against the ORM's shape without binding to a concrete instance.
- **Data mappers isolate the schema.** `prismaMappers` translate Prisma rows (typed with local structural interfaces) into pure domain aggregates, keeping `@prisma/client` generated types out of the core.
- **Domain error taxonomy → HTTP.** Use cases throw `Unauthorized/Forbidden/NotFound/InternalError`; a new `domainErrorHandler` maps them to `401/403/404/500`, exactly reproducing the status codes the original controllers returned inline.
- **Error-handler order preserved.** The middleware pipeline is `auth → domain → prisma → general`, matching the original catch behavior (e.g. the comment-delete `findFirstOrThrow` still surfaces `422` via `P2025`).
- **Auth as an injected interface.** Routers depend on an `AuthMiddleware` shape; the express-jwt configuration (with the secret) is built in frameworks and injected, so routing carries no config or library binding.
- **Entry point moved, not duplicated.** The E2E suite imports `../src/main`; `app.listen` is guarded by `require.main === module` so importing the app never opens a socket.

## 7. Trade-offs

- **`prismaErrorHandler` imports a Prisma runtime class.** Translating ORM errors to HTTP requires `instanceof PrismaClientKnownRequestError`, a value import from `@prisma/client/runtime`. This handler is intentionally scoped as the *Prisma→HTTP adapter boundary*; it uses the external library (not our `frameworks` layer), consistent with the repositories being the Prisma adapter. The alternative — a bespoke port re-throwing translated errors from every repository method — would add significant boilerplate for no behavioral gain.
- **Express types in the adapter layer.** Controllers, presenters, validators, and routers reference Express/express-jwt *types*. In Clean Architecture the web controllers *are* interface adapters, so depending on the delivery library's types here is expected; the concrete app instance is still assembled only in `frameworks`.
- **Router factories return `ReturnType<typeof makeXController>`.** This keeps controller/router contracts in sync without hand-maintaining interfaces, at the cost of a slightly implicit type surface.
- **Logger injected as a narrow interface, not a port.** Chosen per the guidance not to wrap trivial in-process utilities; the mild inconsistency (some infra behind ports, logging behind a plain interface) is deliberate.

## 8. Test / Build Status

| Check                         | Command                | Result                                  |
| ----------------------------- | ---------------------- | --------------------------------------- |
| Type-check                    | `npx tsc --noEmit`     | ✅ clean                                 |
| Production build (emit)       | `npx tsc`              | ✅ emits `dist/main.js`                  |
| E2E suite                     | `npm run test:e2e`     | ✅ 10 suites / 74 tests passed           |
| Boot smoke test               | `node dist/main.js`    | ✅ serves `/` and `/api/tags`; SIGTERM handled |

The E2E suite exercises the refactored structure end-to-end: every test imports `../src/main` (the composition root) and asserts purely over HTTP, so all requests flow through the new routers → controllers → use cases → Prisma repositories.

Old-structure unit tests (`*.test.ts` under `controllers/`, `view/`, `middleware/`, and `utils/test/prismaMock.ts`) tested implementation details that no longer exist and were removed with their modules.

## 9. Test-Driven Iteration

1. Established a green baseline (E2E: 10 suites / 74 tests) before restructuring.
2. Built the layers inward-out: entities → ports → use cases → adapters → frameworks → composition root.
3. Repointed the E2E entry import (`src/app` → `src/main`) and `package.json` scripts (`server` → `main`).
4. Deleted superseded modules; moved the standalone Postman collection out of `src/` (to `postman/`) so the source root holds only layer folders + `main.ts`.
5. Ran `tsc --noEmit` — resolved to a clean type-check.
6. Ran the full E2E suite — **74/74 passed**, confirming byte-faithful HTTP behavior (status codes, payloads, viewer-specific `favorited`/`following` flags, pagination, ownership, and idempotent social operations).
7. Built (`dist/main.js`) and smoke-tested a live boot against the database.

No behavioral regressions were observed; no test assertions were modified (only the app import path changed).
