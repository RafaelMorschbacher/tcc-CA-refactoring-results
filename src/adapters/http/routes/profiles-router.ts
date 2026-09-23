import { RequestHandler, Router } from "express";
import { makeProfileControllers } from "../controllers/profile-controllers";

/**
 * Builds the `/api/profiles` router from its controllers and the authentication
 * middleware.
 */
export function makeProfilesRouter(
  controllers: ReturnType<typeof makeProfileControllers>,
  auth: { authenticate: RequestHandler; optionalAuthenticate: RequestHandler }
): Router {
  const router = Router();

  router.get("/:username", auth.optionalAuthenticate, controllers.get);

  router.post("/:username/follow", auth.authenticate, controllers.follow);

  router.delete("/:username/follow", auth.authenticate, controllers.unfollow);

  return router;
}
