import type { IArticleRepository } from "../../ports/IArticleRepository";
import type { IUserRepository } from "../../ports/IUserRepository";
import type { ArticleWithDetails } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export function createUpdateArticleUseCase(
  articleRepo: IArticleRepository,
  userRepo: IUserRepository
) {
  return async (
    slug: string,
    info: { title?: string; description?: string; body?: string },
    currentUsername: string
  ): Promise<
    | { status: "unauthorized" }
    | { status: "not_found" }
    | { status: "forbidden" }
    | { status: "ok"; article: ArticleWithDetails; currentUser: UserWithRelations }
  > => {
    const currentUser = await userRepo.findByUsername(currentUsername);
    if (!currentUser) return { status: "unauthorized" };
    const existing = await articleRepo.findBySlug(slug);
    if (!existing) return { status: "not_found" };
    if (existing.authorUsername !== currentUsername) return { status: "forbidden" };
    const article = await articleRepo.update(slug, info);
    return { status: "ok", article, currentUser };
  };
}
