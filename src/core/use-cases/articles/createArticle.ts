import type { IArticleRepository } from "../../ports/IArticleRepository";
import type { IUserRepository } from "../../ports/IUserRepository";
import type { ArticleWithDetails } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export function createCreateArticleUseCase(
  articleRepo: IArticleRepository,
  userRepo: IUserRepository
) {
  return async (
    title: string,
    description: string,
    body: string,
    tagNames: string[],
    authorUsername: string
  ): Promise<
    | { status: "unauthorized" }
    | { status: "ok"; article: ArticleWithDetails; currentUser: UserWithRelations }
  > => {
    const currentUser = await userRepo.findByUsername(authorUsername);
    if (!currentUser) return { status: "unauthorized" };
    const article = await articleRepo.create(title, description, body, tagNames, authorUsername);
    return { status: "ok", article, currentUser };
  };
}
