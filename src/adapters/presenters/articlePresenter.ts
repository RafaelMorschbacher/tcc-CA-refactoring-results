import type { ArticleFull } from "../../core/entities/article";
import type { UserWithRelations } from "../../core/entities/user";

export function articlePresenter(
  article: ArticleFull,
  currentUser?: UserWithRelations | null
) {
  const favorited = currentUser
    ? currentUser.favorites.some((f) => f.slug === article.slug)
    : false;

  const tagList = article.tagList.map((t) => t.tagName).sort();

  const following = currentUser
    ? article.author.followedBy.some(
        (u) => u.username === currentUser.username
      )
    : false;

  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
    favorited,
    favoritesCount: article.favoritesCount,
    author: {
      username: article.author.username,
      bio: article.author.bio,
      image: article.author.image,
      following,
    },
  };
}
