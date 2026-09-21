import { Router, RequestHandler } from "express";

interface TagsControllerHandlers {
  get: RequestHandler;
}

export function makeTagsRouter(ctrl: TagsControllerHandlers): Router {
  const router = Router();
  router.get("/", ctrl.get);
  return router;
}
