import { Comment } from "../entities/comment";

/**
 * Port for comment persistence. Implemented by an adapter in an outer layer.
 */
export interface CommentRepository {
  create(slug: string, body: string, authorUsername: string): Promise<Comment>;
  /**
   * Returns the comments of an article. `currentUsername` resolves the
   * viewer-specific follow flag on each comment's author.
   */
  getByArticle(slug: string, currentUsername?: string): Promise<Comment[]>;
  /**
   * Deletes the comment `id` of `slug` when authored by `currentUsername`.
   * Rejects when the comment is not owned by the user.
   */
  delete(
    slug: string,
    id: number,
    currentUsername: string
  ): Promise<Comment | null>;
}
