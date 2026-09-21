import { Router, RequestHandler } from "express";
import { authenticate, optionalAuthenticate } from "../middleware/auth/authenticator";

interface ProfilesControllerHandlers {
  get: RequestHandler;
  follow: RequestHandler;
  unfollow: RequestHandler;
}

export function makeProfilesRouter(ctrl: ProfilesControllerHandlers): Router {
  const router = Router();
  router.get("/:username", optionalAuthenticate, ctrl.get);
  router.post("/:username/follow", authenticate, ctrl.follow);
  router.delete("/:username/follow", authenticate, ctrl.unfollow);
  return router;
}
