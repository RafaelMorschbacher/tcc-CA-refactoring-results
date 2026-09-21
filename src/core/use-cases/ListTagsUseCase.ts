import { TagRepository } from "../ports";

export class ListTagsUseCase {
  constructor(private tagRepository: TagRepository) {}

  async execute(): Promise<string[]> {
    return this.tagRepository.listAll();
  }
}
