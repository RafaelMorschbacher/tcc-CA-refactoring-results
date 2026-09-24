import { Router } from "express";
import makeUserController from "../controllers/userController";
import { userUpdateValidator } from "../middleware/validators/userValidators";
import { AuthMiddleware } from "./AuthMiddleware";

/** Builds the router for the authenticated `/api/user` endpoints. */
export default function makeUserRouter(
  controller: ReturnType<typeof makeUserController>,
  auth: AuthMiddleware
) {
  const router = Router();

  router.get("/", auth.authenticate, controller.get);
  router.put("/", auth.authenticate, userUpdateValidator, controller.update);

  return router;
}
