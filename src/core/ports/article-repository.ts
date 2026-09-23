import { Article } from "../entities/article";

export interface ArticleListFilters {
  tag?: string;
  author?: string;
  favorited?: string;
  limit?: number;
  offset?: number;
}

export interface ArticleCreateInput {
  title: string;
  description: string;
  body: string;
}

export interface ArticleUpdateInput {
  title?: string;
  description?: string;
  body?: string;
}

/**
 * Port for article persistence. Implemented by an adapter in an outer layer.
 */
export interface ArticleRepository {
  create(
    input: ArticleCreateInput,
    tagNames: string[],
    authorUsername: string
  ): Promise<Article>;
  getBySlug(slug: string): Promise<Article | null>;
  list(
    filters: ArticleListFilters
  ): Promise<{ articles: Article[]; count: number }>;
  /**
   * Returns the articles authored by `followedUsernames`.
   * `currentUsername` is used to resolve the viewer-specific follow flag.
   */
  feed(
    followedUsernames: string[],
    currentUsername: string,
    limit?: number,
    offset?: number
  ): Promise<{ articles: Article[]; count: number }>;
  update(slug: string, input: ArticleUpdateInput): Promise<Article>;
  delete(slug: string): Promise<Article>;
  /** Favorites the article for the user; returns null when the article is absent. */
  favorite(currentUsername: string, slug: string): Promise<Article | null>;
  /** Unfavorites the article for the user; returns null when the article is absent. */
  unfavorite(currentUsername: string, slug: string): Promise<Article | null>;
}
