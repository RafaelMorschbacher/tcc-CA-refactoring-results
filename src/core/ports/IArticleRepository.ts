import { Article } from "../entities/Article";

export interface IArticleRepository {
  create(
    title: string,
    description: string,
    body: string,
    tagList: string[],
    authorId: string
  ): Promise<Article>;
  findBySlug(slug: string, viewerId?: string): Promise<Article | null>;
  list(limit: number, offset: number, viewerId?: string): Promise<Article[]>;
  feed(limit: number, offset: number, viewerId: string): Promise<Article[]>;
  update(slug: string, updates: Partial<Article>): Promise<Article>;
  delete(slug: string): Promise<void>;
  favorite(slug: string, userId: string): Promise<void>;
  unfavorite(slug: string, userId: string): Promise<void>;
  count(): Promise<number>;
  countFeed(userId: string): Promise<number>;
}
