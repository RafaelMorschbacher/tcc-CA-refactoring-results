import { NextFunction, Request, Response } from "express";
import GetTags from "../../../core/use-cases/tag/GetTags";
import tagView from "../presenters/tagView";

export interface TagsControllerDeps {
  getTags: GetTags;
}

/** HTTP controller for the `/api/tags` endpoint. */
export default function makeTagsController(deps: TagsControllerDeps) {
  return {
    async get(_req: Request, res: Response, next: NextFunction) {
      try {
        const tags = await deps.getTags.execute();
        return res.json({ tags: tags.map(tagView) });
      } catch (error) {
        return next(error);
      }
    },
  };
}
