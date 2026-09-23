import { Router } from "express";
import { makeTagControllers } from "../controllers/tag-controllers";

/**
 * Builds the `/api/tags` router from its controllers.
 */
export function makeTagsRouter(
  controllers: ReturnType<typeof makeTagControllers>
): Router {
  const router = Router();

  router.get("/", controllers.list);

  return router;
}
