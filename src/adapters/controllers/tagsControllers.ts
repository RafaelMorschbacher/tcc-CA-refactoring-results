import { Request, Response, NextFunction } from "express";
import { ListTagsUseCase } from "../../core/use-cases";

export function createListTagsController(listTagsUseCase: ListTagsUseCase) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tags = await listTagsUseCase.execute();
      res.status(200).json({ tags });
    } catch (error) {
      next(error);
    }
  };
}
