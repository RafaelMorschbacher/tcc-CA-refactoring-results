import { ArticleWithRelations } from "../entities/article";
import { UserWithRelations } from "../entities/user";
import { IArticleRepository, ListArticlesFilter, CreateArticleInput, UpdateArticleInput } from "../ports/IArticleRepository";
import { ITagRepository } from "../ports/ITagRepository";

export class ListArticles {
  constructor(private readonly articleRepo: IArticleRepository) {}

  async execute(
    filter: ListArticlesFilter
  ): Promise<{ articles: ArticleWithRelations[]; count: number }> {
    return this.articleRepo.list(filter);
  }
}

export class GetArticleFeed {
  constructor(private readonly articleRepo: IArticleRepository) {}

  async execute(
    user: UserWithRelations,
    limit?: number,
    offset?: number
  ): Promise<{ articles: ArticleWithRelations[]; count: number }> {
    return this.articleRepo.feed(user, limit, offset);
  }
}

export class GetArticle {
  constructor(private readonly articleRepo: IArticleRepository) {}

  async execute(slug: string): Promise<ArticleWithRelations | null> {
    return this.articleRepo.findBySlug(slug);
  }
}

export class CreateArticle {
  constructor(
    private readonly articleRepo: IArticleRepository,
    private readonly tagRepo: ITagRepository
  ) {}

  async execute(
    info: CreateArticleInput,
    tagList: string[],
    authorUsername: string
  ): Promise<ArticleWithRelations> {
    const tags = tagList.length > 0 ? await this.tagRepo.upsertMany(tagList) : [];
    return this.articleRepo.create(info, tags.map((t) => t.tagName), authorUsername);
  }
}

export class UpdateArticle {
  constructor(private readonly articleRepo: IArticleRepository) {}

  async execute(
    slug: string,
    authorUsername: string,
    info: UpdateArticleInput
  ): Promise<ArticleWithRelations | null> {
    const existing = await this.articleRepo.findBySlug(slug);
    if (!existing) return null;
    if (existing.authorUsername !== authorUsername) throw new ForbiddenError();
    return this.articleRepo.update(slug, info);
  }
}

export class DeleteArticle {
  constructor(private readonly articleRepo: IArticleRepository) {}

  async execute(
    slug: string,
    authorUsername: string
  ): Promise<ArticleWithRelations | null> {
    const existing = await this.articleRepo.findBySlug(slug);
    if (!existing) return null;
    if (existing.authorUsername !== authorUsername) throw new ForbiddenError();
    return this.articleRepo.delete(slug);
  }
}

export class FavoriteArticle {
  constructor(private readonly articleRepo: IArticleRepository) {}

  async execute(username: string, slug: string): Promise<ArticleWithRelations | null> {
    return this.articleRepo.favorite(username, slug);
  }
}

export class UnfavoriteArticle {
  constructor(private readonly articleRepo: IArticleRepository) {}

  async execute(username: string, slug: string): Promise<ArticleWithRelations | null> {
    return this.articleRepo.unfavorite(username, slug);
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super("Forbidden");
    this.name = "ForbiddenError";
  }
}
