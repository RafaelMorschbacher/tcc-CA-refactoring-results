import type { ArticleWithDetails } from "../../core/entities/article";
import type { UserWithRelations } from "../../core/entities/user";
import { presentProfile } from "./profilePresenter";

export function presentArticle(
  article: ArticleWithDetails,
  currentUser?: UserWithRelations | null
) {
  const favorited = currentUser
    ? currentUser.favorites.some((f) => f.slug === article.slug)
    : false;

  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList: article.tagList.map((t) => t.tagName).sort(),
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
    favorited,
    favoritesCount: article.favoritesCount,
    author: presentProfile(article.author, currentUser?.username),
  };
}
