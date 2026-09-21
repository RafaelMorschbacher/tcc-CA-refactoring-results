import type { IArticleRepository } from "../../ports/IArticleRepository";
import type { IUserRepository } from "../../ports/IUserRepository";
import type { ArticleWithDetails } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export function createGetArticleUseCase(
  articleRepo: IArticleRepository,
  userRepo: IUserRepository
) {
  return async (
    slug: string,
    currentUsername?: string
  ): Promise<
    | { status: "not_found" }
    | { status: "ok"; article: ArticleWithDetails; currentUser: UserWithRelations | null }
  > => {
    const article = await articleRepo.findBySlug(slug);
    if (!article) return { status: "not_found" };
    const currentUser = currentUsername
      ? await userRepo.findByUsername(currentUsername)
      : null;
    return { status: "ok", article, currentUser };
  };
}
