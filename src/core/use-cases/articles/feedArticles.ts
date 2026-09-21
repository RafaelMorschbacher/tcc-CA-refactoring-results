import type { IArticleRepository } from "../../ports/articleRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { ArticleFull } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export interface FeedArticlesResult {
  articles: ArticleFull[];
  count: number;
  currentUser: UserWithRelations;
}

export class FeedArticlesUseCase {
  constructor(
    private readonly articleRepo: IArticleRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    username: string,
    limit?: number,
    offset?: number
  ): Promise<FeedArticlesResult | null> {
    const currentUser = await this.userRepo.findByUsername(username);
    if (!currentUser) return null;

    const followedUsernames = currentUser.follows.map((u) => u.username);

    const { articles, count } = await this.articleRepo.findFeed(
      followedUsernames,
      username,
      limit,
      offset
    );

    return { articles, count, currentUser };
  }
}
