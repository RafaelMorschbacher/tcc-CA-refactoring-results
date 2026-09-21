import type { IArticleRepository } from "../../ports/articleRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { ArticleFull } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export interface UnfavoriteArticleResult {
  article: ArticleFull;
  currentUser: UserWithRelations;
}

export class UnfavoriteArticleUseCase {
  constructor(
    private readonly articleRepo: IArticleRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    username: string,
    slug: string
  ): Promise<UnfavoriteArticleResult | null> {
    const currentUser = await this.userRepo.findByUsername(username);
    if (!currentUser) return null;

    const article = await this.articleRepo.unfavorite(slug, username);
    if (!article) return null;

    const refreshedUser = await this.userRepo.findByUsername(username);
    if (!refreshedUser) return null;

    return { article, currentUser: refreshedUser };
  }
}
