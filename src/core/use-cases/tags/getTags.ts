import type { ITagRepository } from "../../ports/ITagRepository";
import type { Tag } from "../../entities/tag";

export function createGetTagsUseCase(tagRepo: ITagRepository) {
  return async (): Promise<Tag[]> => {
    return tagRepo.findAll();
  };
}
