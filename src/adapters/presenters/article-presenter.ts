import { Article, isFavoritedBy } from "../../core/entities/article";
import { User } from "../../core/entities/user";
import { profileView } from "./profile-presenter";

/**
 * Serializes an article into the public JSON shape, resolving the viewer's
 * favorited and following flags.
 */
export function articleView(article: Article, viewer?: User | null) {
  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList: [...article.tagList].sort(),
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
    favorited: isFavoritedBy(article, viewer),
    favoritesCount: article.favoritesCount,
    author: profileView(article.author, viewer),
  };
}
