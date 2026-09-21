import { Router } from "express";
import type { RequestHandler } from "express";

export function makeTagsRouter(getTags: RequestHandler) {
  const router = Router();
  router.get("/", getTags);
  return router;
}
