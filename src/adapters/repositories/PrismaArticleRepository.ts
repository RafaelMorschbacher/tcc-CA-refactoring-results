import type { PrismaClient } from "@prisma/client";
import type { IArticleRepository, ListArticlesOptions } from "../../core/ports/IArticleRepository";
import type { ArticleWithDetails } from "../../core/entities/article";
import slugfy from "../utils/slugfy";

function mapArticle(article: {
  slug: string;
  title: string;
  description: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
  authorUsername: string;
  tagList: Array<{ tagName: string }>;
  author: {
    username: string;
    bio: string | null;
    image: string | null;
    followedBy: Array<{ username: string }>;
  };
  _count: { favoritedBy: number };
}): ArticleWithDetails {
  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
    authorUsername: article.authorUsername,
    tagList: article.tagList.map((t) => ({ tagName: t.tagName })),
    author: {
      username: article.author.username,
      bio: article.author.bio,
      image: article.author.image,
      followedBy: article.author.followedBy.map((u) => ({ username: u.username })),
    },
    favoritesCount: article._count.favoritedBy,
  };
}

const ARTICLE_INCLUDE = {
  tagList: true,
  author: { include: { followedBy: true } },
  _count: { select: { favoritedBy: true } },
} as const;

export class PrismaArticleRepository implements IArticleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findBySlug(slug: string): Promise<ArticleWithDetails | null> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: ARTICLE_INCLUDE,
    });
    if (!article) return null;
    return mapArticle(article);
  }

  async findMany(
    options: ListArticlesOptions
  ): Promise<{ articles: ArticleWithDetails[]; count: number }> {
    const { tag, author, favorited, limit = 20, offset = 0 } = options;
    const where = {
      authorUsername: author,
      tagList: tag ? { some: { tagName: tag } } : undefined,
      favoritedBy: favorited ? { some: { username: favorited } } : undefined,
    };
    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { updatedAt: "desc" },
        include: ARTICLE_INCLUDE,
      }),
      this.prisma.article.count({ where }),
    ]);
    return { articles: articles.map(mapArticle), count };
  }

  async findFeed(
    followedUsernames: string[],
    viewerUsername: string,
    limit = 20,
    offset = 0
  ): Promise<{ articles: ArticleWithDetails[]; count: number }> {
    const where = { authorUsername: { in: followedUsernames } };
    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        include: {
          tagList: true,
          author: {
            include: {
              followedBy: { where: { username: viewerUsername } },
            },
          },
          _count: { select: { favoritedBy: true } },
        },
        take: limit,
        skip: offset,
      }),
      this.prisma.article.count({ where }),
    ]);
    return { articles: articles.map(mapArticle), count };
  }

  async create(
    title: string,
    description: string,
    body: string,
    tagNames: string[],
    authorUsername: string
  ): Promise<ArticleWithDetails> {
    const tags = [];
    for (const tagName of tagNames) {
      tags.push(
        await this.prisma.tag.upsert({
          create: { tagName },
          where: { tagName },
          update: {},
        })
      );
    }
    const slug = slugfy(title);
    const article = await this.prisma.article.create({
      data: {
        title,
        description,
        body,
        slug,
        authorUsername,
        tagList: { connect: tags },
      },
      include: ARTICLE_INCLUDE,
    });
    return mapArticle(article);
  }

  async update(
    slug: string,
    info: { title?: string; description?: string; body?: string }
  ): Promise<ArticleWithDetails> {
    const newSlug = info.title ? slugfy(info.title) : slug;
    const article = await this.prisma.article.update({
      where: { slug },
      data: { ...info, slug: newSlug, updatedAt: new Date() },
      include: ARTICLE_INCLUDE,
    });
    return mapArticle(article);
  }

  async delete(slug: string): Promise<ArticleWithDetails> {
    const article = await this.prisma.article.delete({
      where: { slug },
      include: ARTICLE_INCLUDE,
    });
    return mapArticle(article);
  }

  async favorite(username: string, slug: string): Promise<ArticleWithDetails | null> {
    const existing = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existing) return null;
    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { connect: { username } } },
      include: {
        tagList: true,
        author: {
          include: { followedBy: { where: { username } } },
        },
        _count: { select: { favoritedBy: true } },
      },
    });
    return mapArticle(article);
  }

  async unfavorite(username: string, slug: string): Promise<ArticleWithDetails | null> {
    const existing = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existing) return null;
    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { disconnect: { username } } },
      include: {
        tagList: true,
        author: {
          include: { followedBy: { where: { username } } },
        },
        _count: { select: { favoritedBy: true } },
      },
    });
    return mapArticle(article);
  }
}
