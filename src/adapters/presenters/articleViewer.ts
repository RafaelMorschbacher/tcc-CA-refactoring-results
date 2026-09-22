import { Article, isFavoritedBy } from "../../core/entities/article";
import { User } from "../../core/entities/user";
import profileViewer from "./profileViewer";

/** Projects an article into the API response shape. */
export default function articleViewer(article: Article, currentUser?: User) {
  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList: [...article.tagList].sort(),
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
    favorited: isFavoritedBy(article, currentUser),
    favoritesCount: article.favoritesCount,
    author: profileViewer(article.author, currentUser),
  };
}
