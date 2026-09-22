import { NextFunction, Request, Response } from "express";
import { GetTags } from "../../core/use-cases/tags/getTags";

/** Builds the tags route handler from the injected use case. */
export function makeTagsController(deps: { getTags: GetTags }) {
  return {
    async get(_req: Request, res: Response, next: NextFunction) {
      try {
        const tags = await deps.getTags.execute();
        return res.json({ tags });
      } catch (error) {
        return next(error);
      }
    },
  };
}
