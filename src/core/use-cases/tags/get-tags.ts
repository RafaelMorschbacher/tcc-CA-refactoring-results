import { TagRepository } from "../../ports/tag-repository";

/**
 * Returns the list of every tag name known to the system.
 */
export class GetTags {
  constructor(private readonly tags: TagRepository) {}

  async execute(): Promise<string[]> {
    const tags = await this.tags.list();
    return tags.map((tag) => tag.name);
  }
}
