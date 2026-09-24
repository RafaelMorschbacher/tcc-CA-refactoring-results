import { Tag } from "../../entities/tag";
import { TagRepository } from "../../ports/TagRepository";

/** Returns every tag known to the system. */
export default class GetTags {
  constructor(private readonly tags: TagRepository) {}

  async execute(): Promise<Tag[]> {
    return this.tags.findAll();
  }
}
