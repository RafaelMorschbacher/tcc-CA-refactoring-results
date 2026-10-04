import express, { Express } from "express";
import generalErrorHandler from "./middleware/errorHandling/generalErrorHandler";
import {
  authErrorHandler,
  prismaErrorHandler,
} from "./middleware/errorHandling";
import usersRouter from "./routes/api/users";
import userRouter from "./routes/api/user";
import profilesRouter from "./routes/api/profiles";
import articlesRouter from "./routes/api/articles";
import tagsRouter from "./routes/api/tags";

function createApp(): Express {
  const app = express();

  app.use(express.json());

  app.use("/api/users", usersRouter);
  app.use("/api/user", userRouter);
  app.use("/api/profiles", profilesRouter);
  app.use("/api/articles", articlesRouter);
  app.use("/api/tags", tagsRouter);

  app.get("/", function (_req, res) {
    return res.send("This is just the backend for RealWorld");
  });

  app.use(authErrorHandler, prismaErrorHandler, generalErrorHandler);

  return app;
}

// For backward compatibility with tests and old imports
const app = createApp();

export default app;
export { createApp };
