import { Router } from "express";
import type { RequestHandler } from "express";

interface UserRouterDeps {
  authenticate: RequestHandler;
  userUpdateValidator: RequestHandler;
  userGet: RequestHandler;
  userUpdate: RequestHandler;
}

export function createUserRouter(deps: UserRouterDeps): Router {
  const router = Router();
  router.get("/", deps.authenticate, deps.userGet);
  router.put("/", deps.authenticate, deps.userUpdateValidator, deps.userUpdate);
  return router;
}
