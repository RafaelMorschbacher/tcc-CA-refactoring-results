import type { IArticleRepository } from "../../ports/IArticleRepository";
import type { IUserRepository } from "../../ports/IUserRepository";
import type { ArticleWithDetails } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export function createUnfavoriteArticleUseCase(
  articleRepo: IArticleRepository,
  userRepo: IUserRepository
) {
  return async (
    slug: string,
    currentUsername: string
  ): Promise<
    | { status: "unauthorized" }
    | { status: "not_found" }
    | { status: "ok"; article: ArticleWithDetails; currentUser: UserWithRelations }
  > => {
    const currentUser = await userRepo.findByUsername(currentUsername);
    if (!currentUser) return { status: "unauthorized" };
    const article = await articleRepo.unfavorite(currentUsername, slug);
    if (!article) return { status: "not_found" };
    const updatedUser = await userRepo.findByUsername(currentUsername);
    if (!updatedUser) return { status: "unauthorized" };
    return { status: "ok", article, currentUser: updatedUser };
  };
}
