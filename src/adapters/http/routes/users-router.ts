import { Router } from "express";
import { makeUsersControllers } from "../controllers/users-controllers";
import {
  userLoginValidator,
  userRegisterValidator,
} from "../validators/user-validators";

/**
 * Builds the `/api/users` router from its controllers.
 */
export function makeUsersRouter(
  controllers: ReturnType<typeof makeUsersControllers>
): Router {
  const router = Router();

  router.post("/login", userLoginValidator, controllers.login);

  router.post("/", userRegisterValidator, controllers.register);

  return router;
}
