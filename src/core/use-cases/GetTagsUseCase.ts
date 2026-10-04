import { TagRepository } from '../ports/TagRepository';

export class GetTagsUseCase {
  constructor(private tagRepository: TagRepository) {}

  async execute(): Promise<any[]> {
    return this.tagRepository.findAll();
  }
}
