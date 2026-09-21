import { Article } from "../../core/entities";

export function presentArticle(article: Article, viewerUsername?: string): object {
  const favorited = viewerUsername ? article.favoritedBy.some((username) => username === viewerUsername) : false;
  const tagList = article.tagList.sort();
  const favoritesCount = article.favoritedBy.length;

  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
    favorited,
    favoritesCount,
    author: article.author
      ? {
          username: article.author.username,
          bio: article.author.bio,
          image: article.author.image,
          following: article.author.following,
        }
      : undefined,
  };
}
