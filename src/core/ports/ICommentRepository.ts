import type { CommentWithAuthor } from "../entities/comment";

export interface ICommentRepository {
  create(
    articleSlug: string,
    body: string,
    authorUsername: string,
    viewerUsername: string
  ): Promise<CommentWithAuthor>;
  findAllByArticle(
    articleSlug: string,
    viewerUsername?: string
  ): Promise<CommentWithAuthor[]>;
  delete(id: number, authorUsername: string): Promise<CommentWithAuthor>;
}
