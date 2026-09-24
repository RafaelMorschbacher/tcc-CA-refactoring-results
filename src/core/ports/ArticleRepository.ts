import { ArticleAggregate } from "../entities/article";
import { Tag } from "../entities/tag";

export interface ArticleCreateData {
  title: string;
  description: string;
  body: string;
}

export interface ArticleUpdateData {
  title?: string;
  description?: string;
  body?: string;
}

export interface ArticleListFilters {
  tag?: string;
  author?: string;
  favorited?: string;
  limit?: number;
  offset?: number;
}

export interface ArticleListResult {
  articles: ArticleAggregate[];
  count: number;
}

/**
 * Persistence port for articles. Owned by the use-case layer; implemented by an
 * outer-layer adapter and injected at runtime.
 */
export interface ArticleRepository {
  create(
    data: ArticleCreateData,
    tags: Tag[],
    authorUsername: string
  ): Promise<ArticleAggregate>;

  findBySlug(slug: string): Promise<ArticleAggregate | null>;

  update(slug: string, data: ArticleUpdateData): Promise<ArticleAggregate>;

  delete(slug: string): Promise<ArticleAggregate>;

  list(filters: ArticleListFilters): Promise<ArticleListResult>;

  feed(
    currentUsername: string,
    followingUsernames: string[],
    limit?: number,
    offset?: number
  ): Promise<ArticleListResult>;

  /** Favorite the article for the user; resolves to null when it is absent. */
  favorite(
    currentUsername: string,
    slug: string
  ): Promise<ArticleAggregate | null>;

  /** Unfavorite the article for the user; resolves to null when it is absent. */
  unfavorite(
    currentUsername: string,
    slug: string
  ): Promise<ArticleAggregate | null>;
}
