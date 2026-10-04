import { Article } from '../entities/Article';

export interface ArticleRepository {
  create(article: Article, tags?: any[]): Promise<any>;
  findBySlug(slug: string): Promise<any | null>;
  findMany(filters: {
    tag?: string;
    authorUsername?: string;
    favorited?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ articles: any[]; count: number }>;
  update(slug: string, updates: Partial<Article>): Promise<any>;
  delete(slug: string): Promise<void>;
  favorite(slug: string, username: string): Promise<void>;
  unfavorite(slug: string, username: string): Promise<void>;
  isFavorited(slug: string, username: string): Promise<boolean>;
  getFeed(username: string, limit?: number, offset?: number): Promise<{ articles: any[]; count: number }>;
}
