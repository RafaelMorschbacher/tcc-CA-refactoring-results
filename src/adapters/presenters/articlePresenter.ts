import { ArticleWithRelations } from "../../core/entities/article";
import { User, UserWithRelations } from "../../core/entities/user";
import { profilePresenter } from "./profilePresenter";

export function articlePresenter(
  article: ArticleWithRelations,
  currentUser?: UserWithRelations | null
) {
  const favorited = currentUser
    ? currentUser.favorites.some((f) => f.slug === article.slug)
    : false;

  const tagListView = article.tagList.map((t) => t.tagName).sort();

  const authorView = profilePresenter(article.author, currentUser);

  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList: tagListView,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
    favorited,
    favoritesCount: article.favoritesCount,
    author: authorView,
  };
}
