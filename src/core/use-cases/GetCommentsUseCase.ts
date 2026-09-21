import { Comment } from "../entities";
import { CommentRepository } from "../ports";

export class GetCommentsUseCase {
  constructor(private commentRepository: CommentRepository) {}

  async execute(articleSlug: string, viewerUsername?: string): Promise<Comment[]> {
    return this.commentRepository.findByArticle(articleSlug, viewerUsername);
  }
}
