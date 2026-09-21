import type { Request, Response, NextFunction } from "express";
import type { createGetTagsUseCase } from "../../core/use-cases/tags/getTags";
import { presentTag } from "../presenters/tagPresenter";

type GetTagsUseCase = ReturnType<typeof createGetTagsUseCase>;

export function makeGetTags(getTags: GetTagsUseCase) {
  return async function getTagsHandler(
    _req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const tags = await getTags();
      return res.json({ tags: tags.map(presentTag) });
    } catch (error) {
      return next(error);
    }
  };
}
