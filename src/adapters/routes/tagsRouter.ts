import { Router } from "express";
import type { RequestHandler } from "express";

interface TagsRouterDeps {
  getTags: RequestHandler;
}

export function createTagsRouter(deps: TagsRouterDeps): Router {
  const router = Router();
  router.get("/", deps.getTags);
  return router;
}
