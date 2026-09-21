import type { IArticleRepository, ArticleListFilter } from "../../ports/articleRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { ArticleFull } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export interface ListArticlesResult {
  articles: ArticleFull[];
  count: number;
  currentUser: UserWithRelations | null;
}

export class ListArticlesUseCase {
  constructor(
    private readonly articleRepo: IArticleRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    filter: ArticleListFilter,
    currentUsername?: string
  ): Promise<ListArticlesResult> {
    const currentUser = currentUsername
      ? await this.userRepo.findByUsername(currentUsername)
      : null;

    const { articles, count } = await this.articleRepo.findMany(
      filter,
      currentUsername
    );

    return { articles, count, currentUser };
  }
}
