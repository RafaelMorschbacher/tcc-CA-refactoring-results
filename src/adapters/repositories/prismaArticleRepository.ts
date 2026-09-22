import { PrismaClient } from "@prisma/client";
import { Article } from "../../core/entities/article";
import {
  ArticleListFilters,
  ArticleRepository,
  ArticleUpdateFields,
  NewArticleData,
  PaginatedArticles,
} from "../../core/ports/article-repository";
import { toArticle } from "./prismaMappers";

const ARTICLE_INCLUDE = {
  author: { include: { followedBy: true } },
  tagList: true,
  _count: { select: { favoritedBy: true } },
} as const;

/** Prisma-backed implementation of the {@link ArticleRepository} port. */
export class PrismaArticleRepository implements ArticleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    data: NewArticleData,
    tags: string[],
    authorUsername: string
  ): Promise<Article> {
    const article = await this.prisma.article.create({
      data: {
        title: data.title,
        description: data.description,
        body: data.body,
        slug: data.slug,
        authorUsername,
        tagList: { connect: tags.map((tagName) => ({ tagName })) },
      },
      include: ARTICLE_INCLUDE,
    });
    return toArticle(article);
  }

  async getBySlug(slug: string): Promise<Article | null> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: ARTICLE_INCLUDE,
    });
    return article ? toArticle(article) : null;
  }

  async update(slug: string, fields: ArticleUpdateFields): Promise<Article> {
    const article = await this.prisma.article.update({
      where: { slug },
      data: {
        title: fields.title,
        description: fields.description,
        body: fields.body,
        slug: fields.slug,
        updatedAt: new Date(),
      },
      include: ARTICLE_INCLUDE,
    });
    return toArticle(article);
  }

  async delete(slug: string): Promise<Article> {
    const article = await this.prisma.article.delete({
      where: { slug },
      include: ARTICLE_INCLUDE,
    });
    return toArticle(article);
  }

  async list(filters: ArticleListFilters): Promise<PaginatedArticles> {
    const where = {
      authorUsername: filters.author,
      tagList: filters.tag ? { some: { tagName: filters.tag } } : undefined,
      favoritedBy: filters.favorited
        ? { some: { username: filters.favorited } }
        : undefined,
    };

    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        take: filters.limit ?? 20,
        skip: filters.offset ?? 0,
        orderBy: { updatedAt: "desc" },
        include: ARTICLE_INCLUDE,
      }),
      this.prisma.article.count({ where }),
    ]);

    return { articles: articles.map(toArticle), count };
  }

  async feed(
    followedUsernames: string[],
    limit = 20,
    offset = 0
  ): Promise<PaginatedArticles> {
    const where = { authorUsername: { in: followedUsernames } };

    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        include: ARTICLE_INCLUDE,
        take: limit,
        skip: offset,
      }),
      this.prisma.article.count({ where }),
    ]);

    return { articles: articles.map(toArticle), count };
  }

  async favorite(username: string, slug: string): Promise<Article | null> {
    const existing = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existing) return null;

    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { connect: { username } } },
      include: ARTICLE_INCLUDE,
    });
    return toArticle(article);
  }

  async unfavorite(username: string, slug: string): Promise<Article | null> {
    const existing = await this.prisma.article.findUnique({
      where: { slug },
      select: { slug: true },
    });
    if (!existing) return null;

    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { disconnect: { username } } },
      include: ARTICLE_INCLUDE,
    });
    return toArticle(article);
  }
}
