import type {
  PrismaClient,
  Article as PrismaArticle,
  Tag as PrismaTag,
  User as PrismaUser,
} from "@prisma/client";
import type { IArticleRepository, ArticleListFilter } from "../../core/ports/articleRepository";
import type { ArticleFull, ArticleAuthor } from "../../core/entities/article";

function slugfy(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type PrismaArticleFull = PrismaArticle & {
  tagList: PrismaTag[];
  author: PrismaUser & { followedBy: { username: string }[] };
  _count: { favoritedBy: number };
};

function toArticleFull(p: PrismaArticleFull): ArticleFull {
  const author: ArticleAuthor = {
    username: p.author.username,
    email: p.author.email,
    bio: p.author.bio,
    image: p.author.image,
    followedBy: p.author.followedBy.map((u) => ({ username: u.username })),
  };
  return {
    slug: p.slug,
    title: p.title,
    description: p.description,
    body: p.body,
    authorUsername: p.authorUsername,
    tagList: p.tagList.map((t) => ({ tagName: t.tagName })),
    author,
    favoritesCount: p._count.favoritedBy,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

const articleInclude = (currentUsername?: string) => ({
  author: {
    include: {
      followedBy: currentUsername
        ? { where: { username: currentUsername } }
        : true,
    },
  },
  tagList: true,
  _count: { select: { favoritedBy: true } },
});

export class PrismaArticleRepository implements IArticleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    title: string,
    description: string,
    body: string,
    tagNames: string[],
    authorUsername: string
  ): Promise<ArticleFull> {
    const slug = slugfy(title);

    let tags: PrismaTag[] = [];
    if (tagNames.length > 0) {
      tags = await Promise.all(
        tagNames.map((tagName) =>
          this.prisma.tag.upsert({
            create: { tagName },
            where: { tagName },
            update: {},
          })
        )
      );
    }

    const article = await this.prisma.article.create({
      data: {
        title,
        description,
        body,
        slug,
        authorUsername,
        tagList: { connect: tags.map((t) => ({ tagName: t.tagName })) },
      },
      include: articleInclude(authorUsername),
    });

    return toArticleFull(article as unknown as PrismaArticleFull);
  }

  async findBySlug(
    slug: string,
    currentUsername?: string
  ): Promise<ArticleFull | null> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: articleInclude(currentUsername),
    });
    if (!article) return null;
    return toArticleFull(article as unknown as PrismaArticleFull);
  }

  async findMany(
    filter: ArticleListFilter,
    currentUsername?: string
  ): Promise<{ articles: ArticleFull[]; count: number }> {
    const { tag, authorUsername, favoritedBy, limit = 20, offset = 0 } = filter;
    const where = {
      authorUsername,
      tagList: tag ? { some: { tagName: tag } } : undefined,
      favoritedBy: favoritedBy ? { some: { username: favoritedBy } } : undefined,
    };

    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { updatedAt: "desc" },
        include: articleInclude(currentUsername),
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      articles: articles.map((a) =>
        toArticleFull(a as unknown as PrismaArticleFull)
      ),
      count,
    };
  }

  async findFeed(
    followedUsernames: string[],
    currentUsername: string,
    limit = 20,
    offset = 0
  ): Promise<{ articles: ArticleFull[]; count: number }> {
    const where = {
      authorUsername: { in: followedUsernames },
    };

    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        take: limit,
        skip: offset,
        include: articleInclude(currentUsername),
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      articles: articles.map((a) =>
        toArticleFull(a as unknown as PrismaArticleFull)
      ),
      count,
    };
  }

  async update(
    slug: string,
    fields: { title?: string; description?: string; body?: string },
    currentUsername?: string
  ): Promise<ArticleFull> {
    const newSlug = fields.title ? slugfy(fields.title) : slug;
    const article = await this.prisma.article.update({
      where: { slug },
      data: { ...fields, slug: newSlug, updatedAt: new Date() },
      include: articleInclude(currentUsername),
    });
    return toArticleFull(article as unknown as PrismaArticleFull);
  }

  async delete(slug: string): Promise<ArticleFull> {
    const article = await this.prisma.article.delete({
      where: { slug },
      include: articleInclude(),
    });
    return toArticleFull(article as unknown as PrismaArticleFull);
  }

  async favorite(
    slug: string,
    currentUsername: string
  ): Promise<ArticleFull | null> {
    const existing = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existing) return null;

    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { connect: { username: currentUsername } } },
      include: articleInclude(currentUsername),
    });
    return toArticleFull(article as unknown as PrismaArticleFull);
  }

  async unfavorite(
    slug: string,
    currentUsername: string
  ): Promise<ArticleFull | null> {
    const existing = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existing) return null;

    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { disconnect: { username: currentUsername } } },
      include: articleInclude(currentUsername),
    });
    return toArticleFull(article as unknown as PrismaArticleFull);
  }
}
