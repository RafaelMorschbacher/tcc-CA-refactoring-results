import express, { ErrorRequestHandler, Router } from "express";

/** The resource routers mounted under `/api`, built by the composition root. */
export interface AppRouters {
  users: Router;
  user: Router;
  profiles: Router;
  articles: Router;
  tags: Router;
}

/**
 * Assembles the Express application from pre-built routers and error-handling
 * middleware. This is the framework-level HTTP wiring; the composition root
 * supplies the (already dependency-injected) routers and handlers.
 */
export default function createApp(
  routers: AppRouters,
  errorHandlers: ErrorRequestHandler[]
) {
  const app = express();

  // Allows parsing of json in the body of the request.
  app.use(express.json());

  app.use("/api/users", routers.users);
  app.use("/api/user", routers.user);
  app.use("/api/profiles", routers.profiles);
  app.use("/api/articles", routers.articles);
  app.use("/api/tags", routers.tags);

  app.get("/", function (_req, res) {
    return res.send("This is just the backend for RealWorld");
  });

  app.use(...errorHandlers);

  return app;
}
