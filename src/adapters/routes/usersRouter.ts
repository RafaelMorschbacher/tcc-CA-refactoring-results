import { Router } from "express";
import type { RequestHandler } from "express";

export function makeUsersRouter(
  usersLogin: RequestHandler,
  usersRegister: RequestHandler,
  userLoginValidator: RequestHandler,
  userRegisterValidator: RequestHandler
) {
  const router = Router();
  router.post("/login", userLoginValidator, usersLogin);
  router.post("/", userRegisterValidator, usersRegister);
  return router;
}
