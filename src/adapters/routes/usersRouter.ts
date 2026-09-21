import { Router } from "express";
import type { RequestHandler } from "express";

interface UsersRouterDeps {
  authenticate: RequestHandler;
  userLoginValidator: RequestHandler;
  userRegisterValidator: RequestHandler;
  usersLogin: RequestHandler;
  usersRegister: RequestHandler;
}

export function createUsersRouter(deps: UsersRouterDeps): Router {
  const router = Router();
  router.post("/login", deps.userLoginValidator, deps.usersLogin);
  router.post("/", deps.userRegisterValidator, deps.usersRegister);
  return router;
}
