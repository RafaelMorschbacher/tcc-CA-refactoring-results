import type { NextFunction, Request, Response } from "express";
import type { GetTagsUseCase } from "../../../core/use-cases/tags/getTags";
import { tagPresenter } from "../../presenters/tagPresenter";

export function makeGetTags(useCase: GetTagsUseCase) {
  return async function getTags(_req: Request, res: Response, next: NextFunction) {
    try {
      const tags = await useCase.execute();
      return res.json({ tags: tags.map(tagPresenter) });
    } catch (error) {
      return next(error);
    }
  };
}
