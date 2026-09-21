import type { ArticleWithDetails } from "../entities/article";

export interface ListArticlesOptions {
  tag?: string;
  author?: string;
  favorited?: string;
  limit?: number;
  offset?: number;
}

export interface IArticleRepository {
  findBySlug(slug: string): Promise<ArticleWithDetails | null>;
  findMany(
    options: ListArticlesOptions
  ): Promise<{ articles: ArticleWithDetails[]; count: number }>;
  findFeed(
    followedUsernames: string[],
    viewerUsername: string,
    limit?: number,
    offset?: number
  ): Promise<{ articles: ArticleWithDetails[]; count: number }>;
  create(
    title: string,
    description: string,
    body: string,
    tagNames: string[],
    authorUsername: string
  ): Promise<ArticleWithDetails>;
  update(
    slug: string,
    info: { title?: string; description?: string; body?: string }
  ): Promise<ArticleWithDetails>;
  delete(slug: string): Promise<ArticleWithDetails>;
  favorite(username: string, slug: string): Promise<ArticleWithDetails | null>;
  unfavorite(username: string, slug: string): Promise<ArticleWithDetails | null>;
}
