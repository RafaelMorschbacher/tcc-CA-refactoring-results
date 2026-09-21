import { PrismaClient } from "@prisma/client";
import { Article } from "../../core/entities";
import { ArticleRepository } from "../../core/ports";

const defaultInclude = {
  author: { include: { followedBy: true } },
  tagList: true,
  favoritedBy: true,
  _count: { select: { favoritedBy: true } },
};

export class PrismaArticleRepository implements ArticleRepository {
  constructor(private prisma: PrismaClient) {}

  async create(
    slug: string,
    title: string,
    description: string,
    body: string,
    authorUsername: string,
    tagList: string[]
  ): Promise<Article> {
    for (const tag of tagList) {
      await this.prisma.tag.upsert({
        where: { tagName: tag },
        create: { tagName: tag },
        update: {},
      });
    }

    const article = await this.prisma.article.create({
      data: {
        slug,
        title,
        description,
        body,
        authorUsername,
        tagList: { connect: tagList.map((tag) => ({ tagName: tag })) },
      },
      include: defaultInclude,
    });

    return this.mapToEntity(article, authorUsername);
  }

  async findBySlug(slug: string, viewerUsername?: string): Promise<Article | null> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: defaultInclude,
    });

    if (!article) return null;
    return this.mapToEntity(article, viewerUsername);
  }

  async list(
    limit: number,
    offset: number,
    tag?: string,
    author?: string,
    favorited?: string,
    viewerUsername?: string
  ): Promise<{ articles: Article[]; articlesCount: number }> {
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
        include: defaultInclude,
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      articles: articles.map((a) => this.mapToEntity(a, viewerUsername)),
      articlesCount: count,
    };
  }

  async feed(
    limit: number,
    offset: number,
    viewerUsername: string
  ): Promise<{ articles: Article[]; articlesCount: number }> {
    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where: {
          author: { followedBy: { some: { username: viewerUsername } } },
        },
        take: limit,
        skip: offset,
        orderBy: { updatedAt: "desc" },
        include: defaultInclude,
      }),
      this.prisma.article.count({
        where: {
          author: { followedBy: { some: { username: viewerUsername } } },
        },
      }),
    ]);

    return {
      articles: articles.map((a) => this.mapToEntity(a, viewerUsername)),
      articlesCount: count,
    };
  }

  async update(
    slug: string,
    authorUsername: string,
    title?: string,
    description?: string,
    body?: string
  ): Promise<Article> {
    const existingArticle = await this.prisma.article.findUnique({
      where: { slug },
    });

    if (!existingArticle) throw new Error("Article not found");
    if (existingArticle.authorUsername !== authorUsername) throw new Error("Forbidden");

    const article = await this.prisma.article.update({
      where: { slug },
      data: { title, description, body },
      include: defaultInclude,
    });

    return this.mapToEntity(article, authorUsername);
  }

  async delete(slug: string, authorUsername: string): Promise<Article> {
    const existingArticle = await this.prisma.article.findUnique({
      where: { slug },
    });

    if (!existingArticle) throw new Error("Article not found");
    if (existingArticle.authorUsername !== authorUsername) throw new Error("Forbidden");

    const article = await this.prisma.article.delete({
      where: { slug },
      include: defaultInclude,
    });

    return this.mapToEntity(article, authorUsername);
  }

  async favorite(slug: string, username: string): Promise<Article> {
    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { connect: { username } } },
      include: defaultInclude,
    });

    return this.mapToEntity(article, username);
  }

  async unfavorite(slug: string, username: string): Promise<Article> {
    const article = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { disconnect: { username } } },
      include: defaultInclude,
    });

    return this.mapToEntity(article, username);
  }

  private mapToEntity(prismaArticle: any, viewerUsername?: string): Article {
    const tagList = prismaArticle.tagList.map((t: any) => t.tagName);
    const favoritedBy = prismaArticle.favoritedBy?.map((u: any) => u.username) || [];
    const following = viewerUsername
      ? prismaArticle.author.followedBy.some((u: any) => u.username === viewerUsername)
      : false;

    return new Article(
      prismaArticle.slug,
      prismaArticle.title,
      prismaArticle.description,
      prismaArticle.body,
      prismaArticle.authorUsername,
      tagList,
      prismaArticle.createdAt,
      prismaArticle.updatedAt,
      favoritedBy,
      {
        username: prismaArticle.author.username,
        bio: prismaArticle.author.bio,
        image: prismaArticle.author.image,
        following,
      }
    );
  }
}
