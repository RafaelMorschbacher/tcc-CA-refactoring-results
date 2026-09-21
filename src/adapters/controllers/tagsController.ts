import { Request, Response } from "express";
import { GetTags } from "../../core/use-cases/TagUseCases";
import { tagPresenter } from "../presenters/tagPresenter";

export function makeTagsController(getTags: GetTags) {
  return {
    async get(_req: Request, res: Response) {
      const tags = await getTags.execute();
      return res.json({ tags: tags.map(tagPresenter) });
    },
  };
}
