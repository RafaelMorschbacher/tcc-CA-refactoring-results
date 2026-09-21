import type { ITagRepository } from "../../ports/tagRepository";
import type { Tag } from "../../entities/tag";

export class GetTagsUseCase {
  constructor(private readonly tagRepo: ITagRepository) {}

  async execute(): Promise<Tag[]> {
    return this.tagRepo.findAll();
  }
}
