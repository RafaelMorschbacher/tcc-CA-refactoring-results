import { Router } from "express";
import type { RequestHandler } from "express";

export function makeProfilesRouter(
  getProfile: RequestHandler,
  followProfile: RequestHandler,
  unfollowProfile: RequestHandler,
  authenticate: RequestHandler,
  optionalAuthenticate: RequestHandler
) {
  const router = Router();
  router.get("/:username", optionalAuthenticate, getProfile);
  router.post("/:username/follow", authenticate, followProfile);
  router.delete("/:username/follow", authenticate, unfollowProfile);
  return router;
}
