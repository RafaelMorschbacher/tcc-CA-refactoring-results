import type { IArticleRepository } from "../../ports/articleRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { ArticleFull } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export interface DeleteArticleResult {
  article: ArticleFull;
  currentUser: UserWithRelations;
}

export class DeleteArticleUseCase {
  constructor(
    private readonly articleRepo: IArticleRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    username: string,
    slug: string
  ): Promise<DeleteArticleResult | "unauthorized" | "not_found" | "forbidden"> {
    const currentUser = await this.userRepo.findByUsername(username);
    if (!currentUser) return "unauthorized";

    const existing = await this.articleRepo.findBySlug(slug);
    if (!existing) return "not_found";
    if (existing.authorUsername !== currentUser.username) return "forbidden";

    const article = await this.articleRepo.delete(slug);
    return { article, currentUser };
  }
}
