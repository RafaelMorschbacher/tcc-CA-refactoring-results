import { PrismaClient } from "@prisma/client";
import { ArticleWithRelations } from "../../core/entities/article";
import { UserWithRelations } from "../../core/entities/user";
import {
  IArticleRepository,
  ListArticlesFilter,
  CreateArticleInput,
  UpdateArticleInput,
} from "../../core/ports/IArticleRepository";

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

const articleInclude = {
  author: { include: { followedBy: true } },
  tagList: true,
  _count: { select: { favoritedBy: true } },
} as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toArticle(raw: any): ArticleWithRelations {
  return {
    slug: raw.slug,
    title: raw.title,
    description: raw.description,
    body: raw.body,
    authorUsername: raw.authorUsername,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    tagList: raw.tagList,
    author: raw.author,
    favoritesCount: raw._count.favoritedBy,
  };
}

export class PrismaArticleRepository implements IArticleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findBySlug(slug: string): Promise<ArticleWithRelations | null> {
    const raw = await this.prisma.article.findUnique({ where: { slug }, include: articleInclude });
    return raw ? toArticle(raw) : null;
  }

  async list(
    filter: ListArticlesFilter
  ): Promise<{ articles: ArticleWithRelations[]; count: number }> {
    const { tag, author, favorited, limit = 20, offset = 0 } = filter;
    const where = {
      authorUsername: author,
      tagList: tag ? { some: { tagName: tag } } : undefined,
      favoritedBy: favorited ? { some: { username: favorited } } : undefined,
    };
    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({ where, take: limit, skip: offset, orderBy: { updatedAt: "desc" }, include: articleInclude }),
      this.prisma.article.count({ where }),
    ]);
    return { articles: articles.map(toArticle), count };
  }

  async feed(
    user: UserWithRelations,
    limit = 20,
    offset = 0
  ): Promise<{ articles: ArticleWithRelations[]; count: number }> {
    const where = { authorUsername: { in: user.follows.map((u) => u.username) } };
    const [articles, count] = await Promise.all([
      this.prisma.article.findMany({
        where,
        include: {
          tagList: true,
          author: { include: { followedBy: { where: { username: user.username } } } },
          _count: { select: { favoritedBy: true } },
        },
        take: limit,
        skip: offset,
      }),
      this.prisma.article.count({ where }),
    ]);
    return { articles: articles.map(toArticle), count };
  }

  async create(
    info: CreateArticleInput,
    tags: string[],
    authorUsername: string
  ): Promise<ArticleWithRelations> {
    const slug = slugfy(info.title);
    const raw = await this.prisma.article.create({
      data: { ...info, slug, authorUsername, tagList: { connect: tags.map((tagName) => ({ tagName })) } },
      include: articleInclude,
    });
    return toArticle(raw);
  }

  async update(slug: string, info: UpdateArticleInput): Promise<ArticleWithRelations> {
    const newSlug = info.title ? slugfy(info.title) : slug;
    const raw = await this.prisma.article.update({
      where: { slug },
      data: { ...info, slug: newSlug, updatedAt: new Date() },
      include: articleInclude,
    });
    return toArticle(raw);
  }

  async delete(slug: string): Promise<ArticleWithRelations> {
    const raw = await this.prisma.article.delete({ where: { slug }, include: articleInclude });
    return toArticle(raw);
  }

  async favorite(username: string, slug: string): Promise<ArticleWithRelations | null> {
    const existing = await this.prisma.article.findUnique({ where: { slug }, select: { slug: true } });
    if (!existing) return null;
    const raw = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { connect: { username } } },
      include: { tagList: true, author: { include: { followedBy: { where: { username } } } }, _count: { select: { favoritedBy: true } } },
    });
    return toArticle(raw);
  }

  async unfavorite(username: string, slug: string): Promise<ArticleWithRelations | null> {
    const existing = await this.prisma.article.findUnique({ where: { slug }, select: { slug: true } });
    if (!existing) return null;
    const raw = await this.prisma.article.update({
      where: { slug },
      data: { favoritedBy: { disconnect: { username } } },
      include: { tagList: true, author: { include: { followedBy: { where: { username } } } }, _count: { select: { favoritedBy: true } } },
    });
    return toArticle(raw);
  }
}
