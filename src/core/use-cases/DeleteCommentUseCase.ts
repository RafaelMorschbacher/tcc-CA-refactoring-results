import { CommentRepository } from '../ports/CommentRepository';

export class DeleteCommentUseCase {
  constructor(private commentRepository: CommentRepository) {}

  async execute(commentId: number, authorUsername: string): Promise<void> {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    if (comment.authorUsername !== authorUsername) {
      throw new Error('You do not have permission to delete this comment');
    }

    await this.commentRepository.delete(commentId);
  }
}
