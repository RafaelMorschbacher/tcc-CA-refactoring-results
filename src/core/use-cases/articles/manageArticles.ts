import { Article } from "../../entities/article";
import { User } from "../../entities/user";
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../entities/errors";
import slugify from "../../entities/slug";
import {
  ArticleListFilters,
  ArticleRepository,
} from "../../ports/article-repository";
import { TagRepository } from "../../ports/tag-repository";
import { UserRepository } from "../../ports/user-repository";

export interface ArticleResult {
  article: Article;
  currentUser?: User;
}

export interface ArticleListResult {
  articles: Article[];
  count: number;
  currentUser?: User;
}

export class CreateArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository,
    private readonly tags: TagRepository
  ) {}

  async execute(
    username: string | undefined,
    input: { title: string; description: string; body: string; tagList?: string[] }
  ): Promise<ArticleResult> {
    const currentUser = await this.users.getByUsername(username ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");

    let tags: string[] = [];
    if (input.tagList && input.tagList.length > 0)
      tags = await this.tags.ensure(input.tagList);

    const article = await this.articles.create(
      {
        title: input.title,
        description: input.description,
        body: input.body,
        slug: slugify(input.title),
      },
      tags,
      currentUser.username
    );
    return { article, currentUser };
  }
}

export class GetArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(slug: string, username?: string): Promise<ArticleResult> {
    const currentUser = username ? await this.users.getByUsername(username) : null;
    const article = await this.articles.getBySlug(slug);
    if (!article) throw new NotFoundError("article not found");
    return { article, currentUser: currentUser ?? undefined };
  }
}

export class ListArticles {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    filters: ArticleListFilters,
    username?: string
  ): Promise<ArticleListResult> {
    const currentUser = username ? await this.users.getByUsername(username) : null;
    const { articles, count } = await this.articles.list(filters);
    return { articles, count, currentUser: currentUser ?? undefined };
  }
}

export class FeedArticles {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    username: string | undefined,
    pagination: { limit?: number; offset?: number }
  ): Promise<ArticleListResult> {
    const currentUser = await this.users.getByUsername(username ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");
    const { articles, count } = await this.articles.feed(
      currentUser.follows,
      pagination.limit,
      pagination.offset
    );
    return { articles, count, currentUser };
  }
}

export class UpdateArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    slug: string,
    username: string | undefined,
    fields: { title?: string; description?: string; body?: string }
  ): Promise<ArticleResult> {
    const currentUser = await this.users.getByUsername(username ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");

    const existing = await this.articles.getBySlug(slug);
    if (!existing) throw new NotFoundError("article not found");
    if (existing.authorUsername !== currentUser.username)
      throw new ForbiddenError("not the author");

    const article = await this.articles.update(slug, {
      ...fields,
      slug: fields.title ? slugify(fields.title) : slug,
    });
    return { article, currentUser };
  }
}

export class DeleteArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(slug: string, username?: string): Promise<ArticleResult> {
    const currentUser = await this.users.getByUsername(username ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");

    const existing = await this.articles.getBySlug(slug);
    if (!existing) throw new NotFoundError("article not found");
    if (existing.authorUsername !== currentUser.username)
      throw new ForbiddenError("not the author");

    const article = await this.articles.delete(slug);
    return { article, currentUser };
  }
}

export class FavoriteArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(slug: string, username?: string): Promise<ArticleResult> {
    const currentUser = await this.users.getByUsername(username ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");

    const article = await this.articles.favorite(currentUser.username, slug);
    if (!article) throw new NotFoundError("article not found");

    // Reload the viewer so its favorites list reflects the change.
    const refreshed = await this.users.getByUsername(currentUser.username);
    if (!refreshed) throw new Error("current user vanished after favoriting");
    return { article, currentUser: refreshed };
  }
}

export class UnfavoriteArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(slug: string, username?: string): Promise<ArticleResult> {
    const currentUser = await this.users.getByUsername(username ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");

    const article = await this.articles.unfavorite(currentUser.username, slug);
    if (!article) throw new NotFoundError("article not found");

    const refreshed = await this.users.getByUsername(currentUser.username);
    if (!refreshed) throw new Error("current user vanished after unfavoriting");
    return { article, currentUser: refreshed };
  }
}
