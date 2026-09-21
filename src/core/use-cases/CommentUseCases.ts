import { CommentWithRelations } from "../entities/comment";
import { ICommentRepository } from "../ports/ICommentRepository";

export class GetComments {
  constructor(private readonly commentRepo: ICommentRepository) {}

  async execute(slug: string, viewerUsername?: string): Promise<CommentWithRelations[]> {
    return this.commentRepo.findByArticle(slug, viewerUsername);
  }
}

export class AddComment {
  constructor(private readonly commentRepo: ICommentRepository) {}

  async execute(
    slug: string,
    content: string,
    authorUsername: string
  ): Promise<CommentWithRelations> {
    return this.commentRepo.create(slug, content, authorUsername);
  }
}

export class DeleteComment {
  constructor(private readonly commentRepo: ICommentRepository) {}

  async execute(
    slug: string,
    id: number,
    authorUsername: string
  ): Promise<CommentWithRelations> {
    return this.commentRepo.delete(slug, id, authorUsername);
  }
}
