import { User } from "./user";

/**
 * Author information carried alongside an article.
 */
export interface ArticleAuthor {
  username: string;
  bio: string | null;
  image: string | null;
  /** Usernames known to follow this author. */
  followedByUsernames: string[];
}

/**
 * Enterprise business object representing an article.
 *
 * Pure domain type with no dependency on the persistence or delivery layers.
 */
export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  /** Tag names associated with the article. */
  tagList: string[];
  createdAt: Date;
  updatedAt: Date;
  favoritesCount: number;
  authorUsername: string;
  author: ArticleAuthor;
}

/**
 * Core rule: an article's slug is a URI-safe string derived from its title.
 */
export function slugify(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Core rule: an article is "favorited" by a user when its slug is among the
 * user's favorites. Absence of a viewer means "not favorited".
 */
export function isFavoritedBy(
  article: Pick<Article, "slug">,
  viewer?: Pick<User, "favoriteSlugs"> | null
): boolean {
  return viewer ? viewer.favoriteSlugs.includes(article.slug) : false;
}
