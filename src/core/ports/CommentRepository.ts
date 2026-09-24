import { CommentAggregate } from "../entities/comment";

/**
 * Persistence port for comments. Owned by the use-case layer; implemented by an
 * outer-layer adapter and injected at runtime.
 */
export interface CommentRepository {
  create(
    slug: string,
    body: string,
    authorUsername: string
  ): Promise<CommentAggregate>;

  findByArticle(
    slug: string,
    currentUsername?: string
  ): Promise<CommentAggregate[]>;

  /**
   * Delete comment `id` on article `slug` on behalf of `currentUsername`.
   * Implementations must reject the deletion when the requester is not the
   * author of the comment.
   */
  delete(
    slug: string,
    id: number,
    currentUsername: string
  ): Promise<CommentAggregate | null>;
}
