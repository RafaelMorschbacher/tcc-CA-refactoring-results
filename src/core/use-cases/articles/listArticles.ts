import type { IArticleRepository, ListArticlesOptions } from "../../ports/IArticleRepository";
import type { IUserRepository } from "../../ports/IUserRepository";
import type { ArticleWithDetails } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export function createListArticlesUseCase(
  articleRepo: IArticleRepository,
  userRepo: IUserRepository
) {
  return async (
    options: ListArticlesOptions,
    currentUsername?: string
  ): Promise<{
    articles: ArticleWithDetails[];
    count: number;
    currentUser: UserWithRelations | null;
  }> => {
    const currentUser = currentUsername
      ? await userRepo.findByUsername(currentUsername)
      : null;
    const { articles, count } = await articleRepo.findMany(options);
    return { articles, count, currentUser };
  };
}
