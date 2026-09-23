import { Article } from "../../entities/article";
import { User } from "../../entities/user";
import { UnauthorizedError } from "../../errors";
import { ArticleRepository } from "../../ports/article-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Returns the feed of articles authored by users the authenticated user
 * follows.
 */
export class FeedArticles {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    limit?: number,
    offset?: number
  ): Promise<{ articles: Article[]; count: number; viewer: User }> {
    const viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new UnauthorizedError();

    const { articles, count } = await this.articles.feed(
      viewer.followsUsernames,
      viewer.username,
      limit,
      offset
    );

    return { articles, count, viewer };
  }
}
