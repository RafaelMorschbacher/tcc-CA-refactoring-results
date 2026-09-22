import { TagRepository } from "../../ports/tag-repository";

/** Lists every tag known to the system. */
export class GetTags {
  constructor(private readonly tags: TagRepository) {}

  async execute(): Promise<string[]> {
    return this.tags.getAll();
  }
}
