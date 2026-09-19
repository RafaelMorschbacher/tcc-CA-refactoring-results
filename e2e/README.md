# End-to-End Tests

End-to-end tests for the RealWorld Express + Prisma backend. Every assertion is made through HTTP; no controller, Prisma helper, or view module is imported directly.

## Prerequisites

- **Docker** (for the database)
- **Node.js** dependencies installed (`npm install`)

## First-time setup

1. **Start the database:**

   ```bash
   npm run db:up
   ```

2. **Push the Prisma schema** to the test database:

   ```bash
   npm run migrate:test
   ```

## Running the tests

```bash
npm run test:e2e
```

This command sets `NODE_ENV=test`, loads `.env.test` through the Jest setup file, and runs only the files in `e2e/`.

## Test structure

| File                                    | Routes covered                                                                                |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| `e2e/users.test.ts`                     | `POST /api/users`, `POST /api/users/login`                                                    |
| `e2e/user.test.ts`                      | `GET /api/user`, `PUT /api/user`                                                              |
| `e2e/profiles.test.ts`                  | `GET /api/profiles/:username`, `POST/DELETE /api/profiles/:username/follow`                   |
| `e2e/articles.test.ts`                  | All `/api/articles` routes including feed, favorites                                          |
| `e2e/comments.test.ts`                  | `POST/GET/DELETE /api/articles/:slug/comments/:id`                                            |
| `e2e/tags.test.ts`                      | `GET /api/tags`                                                                               |
| `e2e/journeys/user-lifecycle.test.ts`   | Registration, login, current-user retrieval, profile updates, and public-profile persistence. |
| `e2e/journeys/article-workflow.test.ts` | Article creation, retrieval, update, listing, deletion, and post-deletion behavior.           |
| `e2e/journeys/comment-workflow.test.ts` | Comment creation, retrieval, deletion, and persisted state transitions.                       |
| `e2e/journeys/social-workflow.test.ts`  | Follow, feed, favorite, unfavorite, unfollow, and associated counters.                        |

Each test file clears the database in `beforeEach`, so tests are independent and can run in any order. Beyond route coverage, the suite protects authorization, ownership, missing-resource responses, pagination, idempotent social operations, and viewer-specific fields such as `favorited` and `author.following`.
