import type { ArticleFull } from "../entities/article";

export interface ArticleListFilter {
  tag?: string;
  authorUsername?: string;
  favoritedBy?: string;
  limit?: number;
  offset?: number;
}

export interface IArticleRepository {
  create(
    title: string,
    description: string,
    body: string,
    tagNames: string[],
    authorUsername: string
  ): Promise<ArticleFull>;
  findBySlug(slug: string, currentUsername?: string): Promise<ArticleFull | null>;
  findMany(
    filter: ArticleListFilter,
    currentUsername?: string
  ): Promise<{ articles: ArticleFull[]; count: number }>;
  findFeed(
    followedUsernames: string[],
    currentUsername: string,
    limit?: number,
    offset?: number
  ): Promise<{ articles: ArticleFull[]; count: number }>;
  update(
    slug: string,
    fields: { title?: string; description?: string; body?: string },
    currentUsername?: string
  ): Promise<ArticleFull>;
  delete(slug: string): Promise<ArticleFull>;
  favorite(slug: string, currentUsername: string): Promise<ArticleFull | null>;
  unfavorite(slug: string, currentUsername: string): Promise<ArticleFull | null>;
}
