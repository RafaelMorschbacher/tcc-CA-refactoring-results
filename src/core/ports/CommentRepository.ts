import { Comment } from "../entities";

export interface CommentRepository {
  create(body: string, authorUsername: string, articleSlug: string): Promise<Comment>;
  findByArticle(articleSlug: string, viewerUsername?: string): Promise<Comment[]>;
  delete(id: number, authorUsername: string): Promise<Comment>;
}
