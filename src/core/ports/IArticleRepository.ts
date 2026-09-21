import { ArticleWithRelations } from "../entities/article";
import { UserWithRelations } from "../entities/user";

export interface ListArticlesFilter {
  tag?: string;
  author?: string;
  favorited?: string;
  limit?: number;
  offset?: number;
}

export interface CreateArticleInput {
  title: string;
  description: string;
  body: string;
}

export interface UpdateArticleInput {
  title?: string;
  description?: string;
  body?: string;
}

export interface IArticleRepository {
  findBySlug(slug: string): Promise<ArticleWithRelations | null>;
  list(filter: ListArticlesFilter): Promise<{ articles: ArticleWithRelations[]; count: number }>;
  feed(
    user: UserWithRelations,
    limit?: number,
    offset?: number
  ): Promise<{ articles: ArticleWithRelations[]; count: number }>;
  create(
    info: CreateArticleInput,
    tags: string[],
    authorUsername: string
  ): Promise<ArticleWithRelations>;
  update(slug: string, info: UpdateArticleInput): Promise<ArticleWithRelations>;
  delete(slug: string): Promise<ArticleWithRelations>;
  favorite(username: string, slug: string): Promise<ArticleWithRelations | null>;
  unfavorite(username: string, slug: string): Promise<ArticleWithRelations | null>;
}
