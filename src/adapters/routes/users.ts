import { Router, RequestHandler } from "express";
import { authenticate } from "../middleware/auth/authenticator";
import userRegisterValidator from "../middleware/validators/userRegisterValidator";
import userLoginValidator from "../middleware/validators/userLoginValidator";

interface UsersControllerHandlers {
  register: RequestHandler;
  login: RequestHandler;
}

export function makeUsersRouter(ctrl: UsersControllerHandlers): Router {
  const router = Router();
  router.post("/", userRegisterValidator, ctrl.register);
  router.post("/login", userLoginValidator, ctrl.login);
  return router;
}
