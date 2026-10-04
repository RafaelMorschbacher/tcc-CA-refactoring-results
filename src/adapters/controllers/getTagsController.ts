import { NextFunction, Request, Response } from 'express';
import { GetTagsUseCase } from '../../core/use-cases/GetTagsUseCase';

export function createGetTagsController(getTagsUseCase: GetTagsUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tags = await getTagsUseCase.execute();
      const tagList = tags.map(t => t.tagName);

      return res.status(200).json({ tags: tagList });
    } catch (error) {
      next(error);
    }
  };
}
