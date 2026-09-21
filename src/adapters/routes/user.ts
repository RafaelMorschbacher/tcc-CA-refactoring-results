import { Router, RequestHandler } from "express";
import { authenticate } from "../middleware/auth/authenticator";
import userUpdateValidator from "../middleware/validators/userUpdateValidator";

interface UserControllerHandlers {
  get: RequestHandler;
  update: RequestHandler;
}

export function makeUserRouter(ctrl: UserControllerHandlers): Router {
  const router = Router();
  router.get("/", authenticate, ctrl.get);
  router.put("/", authenticate, userUpdateValidator, ctrl.update);
  return router;
}
