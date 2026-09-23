import type { PrismaClient } from "@prisma/client";
import { Article, slugify } from "../../../core/entities/article";
import {
  ArticleCreateInput,
  ArticleListFilters,
  ArticleRepository,
  ArticleUpdateInput,
} from "../../../core/ports/article-repository";
import { toArticle } from "./mappers";

// Prisma include reused across queries that expose the full article payload.
const fullInclude = {
  author: { include: { followedBy: true } },
  tagList: true,
  _count: { select: { favoritedBy: true } },
} as const;

/**
 * Prisma-backed implementation of the {@link ArticleRepository} port.
 */
export class PrismaArticleRepository implements ArticleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    input: ArticleCreateInput,
    tagNames: string[],
    authorUsername: string
  ): Promise<Article> {
    const article = await this.prisma.article.create({
      data: {
        ...input,
        slug: slugify(input.title),
        authorUsername,
        tagList: { connect: tagNames.map((tagName) => ({ tagName })) },
      },
      include: fullInclude,
    });
    return toArticle(article);
  }

  async getBySlug(slug: string): Promise<Article | null> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: fullInclude,
    });
    return article ? toArticle(article) : null;
  }

  async list(
    filters: ArticleListFilters
  ): Promise<{ articles: Article[]; count: number }> {
    const { tag, author, favorited, limit = 20, offset = 0 } = filters;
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
        include: fullInclude,
      }),
      this.prisma.article.count({ where }),
    ]);

    return { articles: articles.map(toArticle), count };
  }

  async feed(
    followedUsernames: string[],
    currentUsername: string,
    limit = 20,
    offset = 0
  ): Promise<{ articles: Article[]; count: number }> {
    const where = { authorUsername: { in: followedUsernames } };

    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        include: {
          tagList: true,
          author: {
            include: { followedBy: { where: { username: currentUsername } } },
          },
          _count: { select: { favoritedBy: true } },
        },
        take: limit,
        skip: offset,
      }),
      this.prisma.article.count({ where }),
    ]);

    return { articles: articles.map(toArticle), count };
  }

  async update(slug: string, input: ArticleUpdateInput): Promise<Article> {
    const newSlug = input.title ? slugify(input.title) : slug;
    const article = await this.prisma.article.update({
      where: { slug },
      data: { ...input, slug: newSlug, updatedAt: new Date() },
      include: fullInclude,
    });
    return toArticle(article);
  }

  async delete(slug: string): Promise<Article> {
    const article = await this.prisma.article.delete({
      where: { slug },
      include: fullInclude,
    });
    return toArticle(article);
  }

  async favorite(
    currentUsername: string,
    slug: string
  ): Promise<Article | null> {
    const existing = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existing) return null;

    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { connect: { username: currentUsername } } },
      include: {
        tagList: true,
        author: {
          include: { followedBy: { where: { username: currentUsername } } },
        },
        _count: { select: { favoritedBy: true } },
      },
    });
    return toArticle(article);
  }

  async unfavorite(
    currentUsername: string,
    slug: string
  ): Promise<Article | null> {
    const existing = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existing) return null;

    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { disconnect: { username: currentUsername } } },
      include: {
        tagList: true,
        author: {
          include: { followedBy: { where: { username: currentUsername } } },
        },
        _count: { select: { favoritedBy: true } },
      },
    });
    return toArticle(article);
  }
}
