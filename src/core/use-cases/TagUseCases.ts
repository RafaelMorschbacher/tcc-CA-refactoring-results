import { Tag } from "../entities/tag";
import { ITagRepository } from "../ports/ITagRepository";

export class GetTags {
  constructor(private readonly tagRepo: ITagRepository) {}

  async execute(): Promise<Tag[]> {
    return this.tagRepo.findAll();
  }
}
