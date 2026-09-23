import { RequestHandler, Router } from "express";
import { makeUserControllers } from "../controllers/user-controllers";
import { userUpdateValidator } from "../validators/user-validators";

/**
 * Builds the `/api/user` router from its controllers and the authentication
 * middleware.
 */
export function makeUserRouter(
  controllers: ReturnType<typeof makeUserControllers>,
  authenticate: RequestHandler
): Router {
  const router = Router();

  router.get("/", authenticate, controllers.get);

  router.put("/", authenticate, userUpdateValidator, controllers.update);

  return router;
}
