import type { IArticleRepository } from "../../ports/IArticleRepository";
import type { IUserRepository } from "../../ports/IUserRepository";
import type { ArticleWithDetails } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export function createGetArticleFeedUseCase(
  articleRepo: IArticleRepository,
  userRepo: IUserRepository
) {
  return async (
    currentUsername: string,
    limit?: number,
    offset?: number
  ): Promise<
    | { status: "unauthorized" }
    | { status: "ok"; articles: ArticleWithDetails[]; count: number; currentUser: UserWithRelations }
  > => {
    const currentUser = await userRepo.findByUsername(currentUsername);
    if (!currentUser) return { status: "unauthorized" };
    const followedUsernames = currentUser.follows.map((u) => u.username);
    const { articles, count } = await articleRepo.findFeed(
      followedUsernames,
      currentUsername,
      limit,
      offset
    );
    return { status: "ok", articles, count, currentUser };
  };
}
