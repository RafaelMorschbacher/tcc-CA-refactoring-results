import { Router } from "express";
import type { RequestHandler } from "express";

export function makeUserRouter(
  userGet: RequestHandler,
  userUpdate: RequestHandler,
  authenticate: RequestHandler,
  userUpdateValidator: RequestHandler
) {
  const router = Router();
  router.get("/", authenticate, userGet);
  router.put("/", authenticate, userUpdateValidator, userUpdate);
  return router;
}
