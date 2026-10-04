import { User } from "@prisma/client";
import prisma from "../prisma";

export default async function articleFeedPrisma(
  currentUser: User & { follows: User[] },
  limit = 20,
  offset = 0
) {
  const where = {
    authorUsername: { in: currentUser.follows.map((u) => u.username) },
  };

  const [articles, count] = await Promise.all([
    prisma.article.findMany({
      where,
      include: {
        tagList: true,
        author: {
          include: { followedBy: { where: { username: currentUser.username } } },
        },
        _count: { select: { favoritedBy: true } },
      },
      take: limit,
      skip: offset,
    }),
    prisma.article.count({ where }),
  ]);

  return { articles, count };
}
