import prisma from "../prisma";

export default async function articlesListPrisma(
  tag?: string,
  authorUsername?: string,
  favorited?: string,
  limit = 20,
  offset = 0
) {
  const where = {
    authorUsername,
    tagList: tag ? { some: { tagName: tag } } : undefined,
    favoritedBy: favorited ? { some: { username: favorited } } : undefined,
  };

  const [articles, count] = await Promise.all([
    prisma.article.findMany({
      where,
      take: limit,
      skip: offset,
      orderBy: { updatedAt: "desc" },
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
      },
    }),
    prisma.article.count({ where }),
  ]);

  return { articles, count };
}
