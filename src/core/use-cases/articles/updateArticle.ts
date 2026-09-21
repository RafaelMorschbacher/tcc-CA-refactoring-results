import type { IArticleRepository } from "../../ports/articleRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { ArticleFull } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export interface UpdateArticleResult {
  article: ArticleFull;
  currentUser: UserWithRelations;
}

export class UpdateArticleUseCase {
  constructor(
    private readonly articleRepo: IArticleRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    username: string,
    slug: string,
    fields: { title?: string; description?: string; body?: string }
  ): Promise<UpdateArticleResult | "unauthorized" | "not_found" | "forbidden"> {
    const currentUser = await this.userRepo.findByUsername(username);
    if (!currentUser) return "unauthorized";

    const existing = await this.articleRepo.findBySlug(slug);
    if (!existing) return "not_found";
    if (existing.authorUsername !== currentUser.username) return "forbidden";

    const article = await this.articleRepo.update(slug, fields, username);
    return { article, currentUser };
  }
}
