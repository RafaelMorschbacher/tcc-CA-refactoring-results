import { NextFunction, Request, Response } from "express";
import { GetTags } from "../../../core/use-cases/tags/get-tags";
import { respondWithError } from "../http-errors";

/**
 * Builds the controllers for the `/api/tags` route from injected use cases.
 */
export function makeTagControllers(deps: { getTags: GetTags }) {
  return {
    async list(
      _req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const tags = await deps.getTags.execute();
        res.json({ tags });
      } catch (error) {
        respondWithError(error, res, next);
      }
    },
  };
}
