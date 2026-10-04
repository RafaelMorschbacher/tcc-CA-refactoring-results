import { Comment } from '../entities/Comment';

export interface CommentRepository {
  create(comment: Comment): Promise<any>;
  findByArticleSlug(slug: string): Promise<any[]>;
  findById(id: number): Promise<any | null>;
  delete(id: number): Promise<void>;
}
