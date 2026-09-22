import { Comment } from "../entities/comment";

/**
 * Port abstracting comment persistence. Implemented by an outer-layer adapter
 * and injected into the use cases.
 */
export interface CommentRepository {
  create(slug: string, body: string, authorUsername: string): Promise<Comment>;
  getByArticle(slug: string, currentUsername?: string): Promise<Comment[]>;
  /**
   * Deletes comment `id` on article `slug` authored by `username`.
   * Rejects when the comment does not exist or is not owned by the user.
   */
  delete(slug: string, id: number, username: string): Promise<Comment>;
}
