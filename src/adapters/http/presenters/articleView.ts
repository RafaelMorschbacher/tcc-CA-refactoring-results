import { ArticleAggregate } from "../../../core/entities/article";
import { ArticleRef } from "../../../core/entities/user";
import profileView from "./profileView";

/** Viewer context needed to compute the `favorited` and `following` flags. */
export interface ArticleViewer {
  username: string;
  favorites: ArticleRef[];
}

/** Maps a domain article aggregate into the RealWorld `article` payload. */
export default function articleView(
  article: ArticleAggregate,
  viewer?: ArticleViewer
) {
  const favorited = viewer
    ? viewer.favorites.some((value) => value.slug === article.slug)
    : false;

  const tagListView = article.tagList.map((tag) => tag.tagName).sort();

  const authorView = profileView(article.author, viewer);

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
