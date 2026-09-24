import { Router } from "express";
import makeTagsController from "../controllers/tagsController";

/** Builds the router for the `/api/tags` endpoint. */
export default function makeTagsRouter(
  controller: ReturnType<typeof makeTagsController>
) {
  const router = Router();

  router.get("/", controller.get);

  return router;
}
