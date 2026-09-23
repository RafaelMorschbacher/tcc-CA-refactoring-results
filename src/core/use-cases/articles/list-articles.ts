import { Article } from "../../entities/article";
import { User } from "../../entities/user";
import {
  ArticleListFilters,
  ArticleRepository,
} from "../../ports/article-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Lists articles matching the given filters, optionally from a viewer's
 * perspective.
 */
export class ListArticles {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    filters: ArticleListFilters,
    currentUsername?: string
  ): Promise<{ articles: Article[]; count: number; viewer: User | null }> {
    const viewer = await this.users.getByUsername(currentUsername);
    const { articles, count } = await this.articles.list(filters);
    return { articles, count, viewer };
  }
}
