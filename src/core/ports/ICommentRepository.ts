import { Comment } from "../entities/Comment";

export interface ICommentRepository {
  create(body: string, articleSlug: string, authorId: string): Promise<Comment>;
  findById(id: string, viewerId?: string): Promise<Comment | null>;
  findByArticleSlug(slug: string, viewerId?: string): Promise<Comment[]>;
  delete(id: string): Promise<void>;
}
