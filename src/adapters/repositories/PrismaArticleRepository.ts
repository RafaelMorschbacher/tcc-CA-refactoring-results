import { PrismaClient } from '@prisma/client';
import { ArticleRepository } from '../../core/ports/ArticleRepository';
import { Article } from '../../core/entities/Article';

export class PrismaArticleRepository implements ArticleRepository {
  constructor(private prisma: PrismaClient) {}

  async create(article: Article, tags?: any[]): Promise<any> {
    return this.prisma.article.create({
      data: {
        title: article.title,
        description: article.description,
        body: article.body,
        slug: article.slug,
        authorUsername: article.authorUsername,
        tagList: tags ? { connect: tags } : undefined,
      },
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
      },
    });
  }

  async findBySlug(slug: string): Promise<any | null> {
    return this.prisma.article.findUnique({
      where: { slug },
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
      },
    });
  }

  async findMany(filters: {
    tag?: string;
    authorUsername?: string;
    favorited?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ articles: any[]; count: number }> {
    const where = {
      authorUsername: filters.authorUsername,
      tagList: filters.tag ? { some: { tagName: filters.tag } } : undefined,
      favoritedBy: filters.favorited ? { some: { username: filters.favorited } } : undefined,
    };

    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        take: filters.limit || 20,
        skip: filters.offset || 0,
        orderBy: { updatedAt: 'desc' },
        include: {
          author: { include: { followedBy: true } },
          tagList: true,
          _count: { select: { favoritedBy: true } },
        },
      }),
      this.prisma.article.count({ where }),
    ]);

    return { articles, count };
  }

  async update(slug: string, updates: Partial<Article>): Promise<any> {
    return this.prisma.article.update({
      where: { slug },
      data: {
        title: updates.title,
        description: updates.description,
        body: updates.body,
      },
      include: {
        author: { include: { followedBy: true } },
        tagList: true,
        _count: { select: { favoritedBy: true } },
      },
    });
  }

  async delete(slug: string): Promise<void> {
    await this.prisma.article.delete({ where: { slug } });
  }

  async favorite(slug: string, username: string): Promise<void> {
    await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { connect: { username } } },
    });
  }

  async unfavorite(slug: string, username: string): Promise<void> {
    await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { disconnect: { username } } },
    });
  }

  async isFavorited(slug: string, username: string): Promise<boolean> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      select: {
        favoritedBy: {
          where: { username },
        },
      },
    });
    return article?.favoritedBy.length ? true : false;
  }

  async getFeed(username: string, limit?: number, offset?: number): Promise<{ articles: any[]; count: number }> {
    const currentUser = await this.prisma.user.findUnique({
      where: { username },
      select: { follows: { select: { username: true } } },
    });

    const followingUsernames = currentUser?.follows.map((u: any) => u.username) || [];

    const where = {
      authorUsername: { in: followingUsernames },
    };

    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        take: limit || 20,
        skip: offset || 0,
        orderBy: { updatedAt: 'desc' as any },
        include: {
          author: { include: { followedBy: true } },
          tagList: true,
          _count: { select: { favoritedBy: true } },
        },
      }),
      this.prisma.article.count({ where }),
    ]);

    return { articles, count };
  }
}
