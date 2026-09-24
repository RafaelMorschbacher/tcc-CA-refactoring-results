import { Router } from "express";
import makeUsersController from "../controllers/usersController";
import {
  userLoginValidator,
  userRegisterValidator,
} from "../middleware/validators/userValidators";

/** Builds the router for the public `/api/users` endpoints. */
export default function makeUsersRouter(
  controller: ReturnType<typeof makeUsersController>
) {
  const router = Router();

  router.post("/login", userLoginValidator, controller.login);
  router.post("/", userRegisterValidator, controller.register);

  return router;
}
