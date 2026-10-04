import slugfy from "../../utils/slugfy";
import { Article } from "../../core/entities/Article";
import { IArticleRepository } from "../../core/ports/IArticleRepository";
import prismaClient from "../../frameworks/database/prismaClient";

export class PrismaArticleRepository implements IArticleRepository {
  async create(
    title: string,
    description: string,
    body: string,
    tagList: string[],
    authorId: string
  ): Promise<Article> {
    const slug = slugfy(title);

    const tags = await Promise.all(
      tagList.map((tagName) =>
        prismaClient.tag.findUnique({ where: { tagName } })
      )
    );

    const article = await prismaClient.article.create({
      data: {
        title,
        slug,
        description,
        body,
        authorUsername: authorId,
        tagList: { connect: tags.filter((t) => t !== null).map((t) => ({ tagName: t!.tagName })) },
      },
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
      },
    });

    return this.mapToEntity(article, undefined);
  }

  async findBySlug(slug: string, viewerId?: string): Promise<Article | null> {
    const article = await prismaClient.article.findUnique({
      where: { slug },
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
        favoritedBy: viewerId ? { where: { username: viewerId } } : false,
      },
    });

    return article ? this.mapToEntity(article, viewerId) : null;
  }

  async list(limit: number, offset: number, viewerId?: string): Promise<Article[]> {
    const articles = await prismaClient.article.findMany({
      take: limit,
      skip: offset,
      orderBy: { updatedAt: "desc" },
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
        favoritedBy: viewerId ? { where: { username: viewerId } } : false,
      },
    });

    return articles.map((a) => this.mapToEntity(a, viewerId));
  }

  async feed(limit: number, offset: number, viewerId: string): Promise<Article[]> {
    const articles = await prismaClient.article.findMany({
      where: {
        author: {
          followedBy: { some: { username: viewerId } },
        },
      },
      take: limit,
      skip: offset,
      orderBy: { updatedAt: "desc" },
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
        favoritedBy: { where: { username: viewerId } },
      },
    });

    return articles.map((a) => this.mapToEntity(a, viewerId));
  }

  async update(slug: string, updates: Partial<Article>): Promise<Article> {
    const updateData: any = {};
    if (updates.title) updateData.title = updates.title;
    if (updates.description) updateData.description = updates.description;
    if (updates.body) updateData.body = updates.body;

    const article = await prismaClient.article.update({
      where: { slug },
      data: updateData,
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
      },
    });

    return this.mapToEntity(article, undefined);
  }

  async delete(slug: string): Promise<void> {
    await prismaClient.article.delete({ where: { slug } });
  }

  async favorite(slug: string, userId: string): Promise<void> {
    await prismaClient.article.update({
      where: { slug },
      data: { favoritedBy: { connect: { username: userId } } },
    });
  }

  async unfavorite(slug: string, userId: string): Promise<void> {
    await prismaClient.article.update({
      where: { slug },
      data: { favoritedBy: { disconnect: { username: userId } } },
    });
  }

  async count(): Promise<number> {
    return prismaClient.article.count();
  }

  async countFeed(userId: string): Promise<number> {
    return prismaClient.article.count({
      where: {
        author: {
          followedBy: { some: { username: userId } },
        },
      },
    });
  }

  private mapToEntity(prismaArticle: any, viewerId?: string): Article {
    const isFavorited = Array.isArray(prismaArticle.favoritedBy)
      ? prismaArticle.favoritedBy.some((u: any) => u.username === viewerId)
      : false;

    return {
      slug: prismaArticle.slug,
      title: prismaArticle.title,
      description: prismaArticle.description,
      body: prismaArticle.body,
      tagList: prismaArticle.tagList.map((t: any) => t.tagName),
      createdAt: prismaArticle.createdAt,
      updatedAt: prismaArticle.updatedAt,
      favorited: isFavorited,
      favoritesCount: prismaArticle._count.favoritedBy,
      author: {
        username: prismaArticle.author.username,
        bio: prismaArticle.author.bio,
        image: prismaArticle.author.image,
        following: prismaArticle.author.followedBy.some(
          (u: any) => u.username === viewerId
        ),
      },
    };
  }
}
