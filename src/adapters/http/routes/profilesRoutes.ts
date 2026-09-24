import { Router } from "express";
import makeProfileController from "../controllers/profileController";
import { AuthMiddleware } from "./AuthMiddleware";

/** Builds the router for the `/api/profiles` endpoints. */
export default function makeProfilesRouter(
  controller: ReturnType<typeof makeProfileController>,
  auth: AuthMiddleware
) {
  const router = Router();

  router.get("/:username", auth.optionalAuthenticate, controller.get);
  router.post("/:username/follow", auth.authenticate, controller.follow);
  router.delete("/:username/follow", auth.authenticate, controller.unfollow);

  return router;
}
