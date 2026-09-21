import { Router } from "express";
import type { RequestHandler } from "express";

interface ProfilesRouterDeps {
  authenticate: RequestHandler;
  optionalAuthenticate: RequestHandler;
  getProfile: RequestHandler;
  followProfile: RequestHandler;
  unfollowProfile: RequestHandler;
}

export function createProfilesRouter(deps: ProfilesRouterDeps): Router {
  const router = Router();
  router.get("/:username", deps.optionalAuthenticate, deps.getProfile);
  router.post("/:username/follow", deps.authenticate, deps.followProfile);
  router.delete("/:username/follow", deps.authenticate, deps.unfollowProfile);
  return router;
}
