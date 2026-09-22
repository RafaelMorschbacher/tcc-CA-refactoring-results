import { User } from "./user";

/**
 * Enterprise business object representing an article.
 * The author is embedded as a full {@link User} so projections can compute
 * the viewer's follow relationship without another lookup.
 */
export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: Date;
  updatedAt: Date;
  authorUsername: string;
  author: User;
  favoritesCount: number;
}

/**
 * Determines whether `viewer` has favorited `article`.
 * Core business rule used by the article projection.
 */
export function isFavoritedBy(article: Article, viewer?: User): boolean {
  if (!viewer) return false;
  return viewer.favorites.includes(article.slug);
}
