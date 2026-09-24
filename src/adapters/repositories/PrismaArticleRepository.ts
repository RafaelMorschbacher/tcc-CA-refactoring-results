import type { PrismaClient } from "@prisma/client";
import { ArticleAggregate } from "../../core/entities/article";
import slugify from "../../core/entities/slug";
import { Tag } from "../../core/entities/tag";
import {
  ArticleCreateData,
  ArticleListFilters,
  ArticleListResult,
  ArticleRepository,
  ArticleUpdateData,
} from "../../core/ports/ArticleRepository";
import { toArticleAggregate } from "./prismaMappers";

/** Prisma include shared by queries that must return a full article aggregate. */
const fullArticleInclude = {
  author: { include: { followedBy: true } },
  tagList: true,
  _count: { select: { favoritedBy: true } },
} as const;

/** Prisma-backed implementation of {@link ArticleRepository}. */
export default class PrismaArticleRepository implements ArticleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    data: ArticleCreateData,
    tags: Tag[],
    authorUsername: string
  ): Promise<ArticleAggregate> {
    const slug = slugify(data.title);
    const article = await this.prisma.article.create({
      data: {
        ...data,
        slug,
        authorUsername,
        tagList: { connect: tags.map((t) => ({ tagName: t.tagName })) },
      },
      include: fullArticleInclude,
    });
    return toArticleAggregate(article);
  }

  async findBySlug(slug: string): Promise<ArticleAggregate | null> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: fullArticleInclude,
    });
    return article ? toArticleAggregate(article) : null;
  }

  async update(
    slug: string,
    data: ArticleUpdateData
  ): Promise<ArticleAggregate> {
    const newSlug = data.title ? slugify(data.title) : slug;
    const article = await this.prisma.article.update({
      where: { slug },
      data: { ...data, slug: newSlug, updatedAt: new Date() },
      include: fullArticleInclude,
    });
    return toArticleAggregate(article);
  }

  async delete(slug: string): Promise<ArticleAggregate> {
    const article = await this.prisma.article.delete({
      where: { slug },
      include: fullArticleInclude,
    });
    return toArticleAggregate(article);
  }

  async list(filters: ArticleListFilters): Promise<ArticleListResult> {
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
        include: fullArticleInclude,
      }),
      this.prisma.article.count({ where }),
    ]);

    return { articles: articles.map(toArticleAggregate), count };
  }

  async feed(
    currentUsername: string,
    followingUsernames: string[],
    limit = 20,
    offset = 0
  ): Promise<ArticleListResult> {
    const where = { authorUsername: { in: followingUsernames } };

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

    return { articles: articles.map(toArticleAggregate), count };
  }

  async favorite(
    currentUsername: string,
    slug: string
  ): Promise<ArticleAggregate | null> {
    const existingArticle = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existingArticle) return null;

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
    return toArticleAggregate(article);
  }

  async unfavorite(
    currentUsername: string,
    slug: string
  ): Promise<ArticleAggregate | null> {
    const existingArticle = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existingArticle) return null;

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
    return toArticleAggregate(article);
  }
}
