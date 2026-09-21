import type { IArticleRepository } from "../../ports/articleRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { ArticleFull } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export interface GetArticleResult {
  article: ArticleFull;
  currentUser: UserWithRelations | null;
}

export class GetArticleUseCase {
  constructor(
    private readonly articleRepo: IArticleRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    slug: string,
    currentUsername?: string
  ): Promise<GetArticleResult | null> {
    const currentUser = currentUsername
      ? await this.userRepo.findByUsername(currentUsername)
      : null;

    const article = await this.articleRepo.findBySlug(slug, currentUsername);
    if (!article) return null;

    return { article, currentUser };
  }
}
