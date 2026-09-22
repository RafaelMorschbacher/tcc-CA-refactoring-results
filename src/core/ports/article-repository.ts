import { Article } from "../entities/article";

export interface NewArticleData {
  title: string;
  description: string;
  body: string;
  slug: string;
}

export interface ArticleUpdateFields {
  title?: string;
  description?: string;
  body?: string;
  /** New slug, pre-computed by the use case when the title changes. */
  slug: string;
}

export interface ArticleListFilters {
  tag?: string;
  author?: string;
  favorited?: string;
  limit?: number;
  offset?: number;
}

export interface PaginatedArticles {
  articles: Article[];
  count: number;
}

/**
 * Port abstracting article persistence. Implemented by an outer-layer adapter
 * and injected into the use cases.
 */
export interface ArticleRepository {
  create(data: NewArticleData, tags: string[], authorUsername: string): Promise<Article>;
  getBySlug(slug: string): Promise<Article | null>;
  update(slug: string, fields: ArticleUpdateFields): Promise<Article>;
  delete(slug: string): Promise<Article>;
  list(filters: ArticleListFilters): Promise<PaginatedArticles>;
  feed(followedUsernames: string[], limit?: number, offset?: number): Promise<PaginatedArticles>;
  /** Favorites `slug` for `username`; resolves to null when the article is missing. */
  favorite(username: string, slug: string): Promise<Article | null>;
  /** Unfavorites `slug` for `username`; resolves to null when the article is missing. */
  unfavorite(username: string, slug: string): Promise<Article | null>;
}
