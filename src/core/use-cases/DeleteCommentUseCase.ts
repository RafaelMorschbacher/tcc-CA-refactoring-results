import { Comment } from "../entities";
import { CommentRepository } from "../ports";

export class DeleteCommentUseCase {
  constructor(private commentRepository: CommentRepository) {}

  async execute(id: number, authorUsername: string): Promise<Comment> {
    return this.commentRepository.delete(id, authorUsername);
  }
}
