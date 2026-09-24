import { ArticleAggregate } from "../../entities/article";
import { UnauthorizedError } from "../../entities/errors";
import { UserAggregate } from "../../entities/user";
import { ArticleRepository } from "../../ports/ArticleRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface FeedInput {
  limit?: number;
  offset?: number;
}

export interface ArticleListOutput {
  articles: ArticleAggregate[];
  count: number;
  currentUser: UserAggregate;
}

/** Returns the feed of articles authored by users the viewer follows. */
export default class FeedArticles {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    input: FeedInput
  ): Promise<ArticleListOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError();

    const { articles, count } = await this.articles.feed(
      currentUser.username,
      currentUser.follows.map((u) => u.username),
      input.limit,
      input.offset
    );

    return { articles, count, currentUser };
  }
}
