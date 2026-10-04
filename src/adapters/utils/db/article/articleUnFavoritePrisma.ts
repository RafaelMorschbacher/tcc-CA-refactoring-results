import { User } from "@prisma/client";
import prisma from "../prisma";

export default async function articleUnFavoritePrisma(
  currentUser: User,
  slug: string
) {
  const existingArticle = await prisma.article.findUnique({
    where: { slug },
    select: { slug: true },
  });
  if (!existingArticle) return null;

  const article = await prisma.article.update({
    where: { slug },
    data: { favoritedBy: { disconnect: { username: currentUser.username } } },
    include: {
      tagList: true,
      author: {
        include: { followedBy: { where: { username: currentUser.username } } },
      },
      _count: { select: { favoritedBy: true } },
    },
  });
  return article;
}
