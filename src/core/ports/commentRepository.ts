import type { CommentFull } from "../entities/comment";

export interface ICommentRepository {
  create(
    articleSlug: string,
    body: string,
    authorUsername: string
  ): Promise<CommentFull>;
  findByArticle(articleSlug: string, currentUsername?: string): Promise<CommentFull[]>;
  delete(id: number, authorUsername: string): Promise<CommentFull>;
}
