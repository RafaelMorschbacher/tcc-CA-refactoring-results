import express from "express";
import type { Application, Router, ErrorRequestHandler } from "express";

interface RouterMount {
  path: string;
  router: Router;
}

export function createApp(
  routers: RouterMount[],
  errorHandlers: ErrorRequestHandler[]
): Application {
  const app = express();

  app.use(express.json());

  for (const { path, router } of routers) {
    app.use(path, router);
  }

  app.get("/", (_req, res) => {
    res.send("This is just the backend for RealWorld");
  });

  for (const handler of errorHandlers) {
    app.use(handler);
  }

  return app;
}
