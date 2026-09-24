import { ArticleAggregate } from "../../entities/article";
import { UserAggregate } from "../../entities/user";
import {
  ArticleListFilters,
  ArticleRepository,
} from "../../ports/ArticleRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface ArticleListOutput {
  articles: ArticleAggregate[];
  count: number;
  currentUser: UserAggregate | null;
}

/** Lists articles matching optional filters, for an optional viewer. */
export default class ListArticles {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    filters: ArticleListFilters
  ): Promise<ArticleListOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");

    const { articles, count } = await this.articles.list(filters);

    return { articles, count, currentUser };
  }
}
