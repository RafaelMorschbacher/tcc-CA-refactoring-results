# RealWorld Express + Prisma Backend

A TypeScript implementation of an API. It provides authentication, profiles, articles, comments, tags, follows, favorites, pagination, and a PostgreSQL persistence layer.

The end-to-end suite is the behavioral safety net for the project and is intended to be run before and after refactoring.

## Stack

- Node.js and TypeScript
- Express
- Prisma and PostgreSQL
- JWT authentication with `express-jwt`
- Jest and Supertest
- Docker Compose for local PostgreSQL

## Prerequisites

- Node.js and npm
- Docker and Docker Compose

## Setup

Install dependencies:

```bash
npm install
```

Start PostgreSQL. This creates a `realworld` database and a separate `realworld_test` database:

```bash
npm run db:up
```

Create `.env.development` for local development:

```dotenv
DATABASE_URL=postgresql://realworld:realworld@localhost:5432/realworld
JWT_SECRET=replace-with-a-local-secret
NODE_ENV=development
```

Create `.env` with the same variables when running a production build locally:

```dotenv
DATABASE_URL=postgresql://realworld:realworld@localhost:5432/realworld
JWT_SECRET=replace-with-a-local-secret
NODE_ENV=production
```

Apply the schema to the development database:

```bash
npm run migrate:develop
```

Start the development server at `http://localhost:3000`:

```bash
npm run develop
```

Set `PORT` to use a different port.

## Commands

| Command                   | Purpose                                                        |
| ------------------------- | -------------------------------------------------------------- |
| `npm run develop`         | Start the API with automatic reload using `.env.development`.  |
| `npm run build`           | Compile TypeScript into `dist/` using `.env`.                  |
| `npm start`               | Start the compiled server.                                     |
| `npm test`                | Run unit tests with `.env.development`.                        |
| `npm run test:e2e`        | Run all HTTP-level end-to-end tests against the test database. |
| `npm run migrate:develop` | Push the Prisma schema to the development database.            |
| `npm run migrate:test`    | Push the Prisma schema to `realworld_test`.                    |
| `npm run db:up`           | Start PostgreSQL in Docker.                                    |
| `npm run db:down`         | Stop the Docker database.                                      |
| `npm run studio:develop`  | Open Prisma Studio for the development database.               |
| `npm run lint`            | Run ESLint.                                                    |
| `npm run style`           | Check Prettier formatting.                                     |

## API Scope

The application exposes the RealWorld API under `/api`:

| Resource | Operations                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Users    | Register, log in, read the current user, update the current user.                                                              |
| Profiles | Read a profile, follow, and unfollow.                                                                                          |
| Articles | List and filter by tag, author, or favorite; read, create, update, delete, favorite, unfavorite, and view a personalized feed. |
| Comments | Create, list, and delete article comments.                                                                                     |
| Tags     | List all tags in use.                                                                                                          |

Authenticated requests use the RealWorld convention:

```http
Authorization: Token <jwt>
```

## End-to-End Tests

The E2E suite exercises the public HTTP API only. It starts an ephemeral server, clears the test database before every test, and uses `.env.test` when `NODE_ENV=test`.

Before the first run, ensure Docker is running and initialize the test schema:

```bash
npm run db:up
npm run migrate:test
npm run test:e2e
```

The suite covers all registered endpoints and the principal workflows:

- Registration, login, current-user retrieval, profile updates, and password changes.
- Article creation, reading, filtering, pagination, updating, deletion, and missing-resource behavior.
- Authenticated article projections such as `favorited` and `author.following`.
- Following, feeds, favorites, and idempotent follow/unfollow behavior.
- Comment creation, retrieval, ownership enforcement, and deletion.
- Tag discovery.

See [e2e/README.md](e2e/README.md) for the per-file test map.

## Project Layout

```text
src/
	controllers/  HTTP handlers organized by resource
	middleware/   authentication, validation, and error handling
	routes/       Express route registration
	utils/db/     Prisma persistence helpers
	view/         API response projections
	app.ts        Express application composition
	server.ts     HTTP server entry point
prisma/
	schema.prisma PostgreSQL schema
e2e/            HTTP-level API and workflow tests
docker/         PostgreSQL initialization
```

## Refactoring Gate

Use the E2E suite as the first compatibility check for architectural changes:

```bash
npm run test:e2e
npm run build
```

The suite asserts observable API behavior, including status codes, response shapes, authorization, ownership, persisted state transitions, pagination, and viewer-specific fields. Keep it green while reorganizing implementation layers.

## References

- [RealWorld specification](https://github.com/gothinkster/realworld)
- [Express](https://expressjs.com/)
- [Prisma](https://www.prisma.io/)
