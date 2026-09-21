import { CommentWithRelations } from "../entities/comment";

export interface ICommentRepository {
  findByArticle(slug: string, viewerUsername?: string): Promise<CommentWithRelations[]>;
  create(slug: string, content: string, authorUsername: string): Promise<CommentWithRelations>;
  delete(slug: string, id: number, authorUsername: string): Promise<CommentWithRelations>;
}
