import { Comment } from "../entities";
import { CommentRepository } from "../ports";

export class CreateCommentUseCase {
  constructor(private commentRepository: CommentRepository) {}

  async execute(body: string, authorUsername: string, articleSlug: string): Promise<Comment> {
    return this.commentRepository.create(body, authorUsername, articleSlug);
  }
}
