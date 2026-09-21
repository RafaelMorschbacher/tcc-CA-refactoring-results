import type { IArticleRepository } from "../../ports/articleRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { ArticleFull } from "../../entities/article";
import type { UserWithRelations } from "../../entities/user";

export interface CreateArticleResult {
  article: ArticleFull;
  currentUser: UserWithRelations;
}

export class CreateArticleUseCase {
  constructor(
    private readonly articleRepo: IArticleRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    username: string,
    title: string,
    description: string,
    body: string,
    tagList: string[]
  ): Promise<CreateArticleResult | null> {
    const currentUser = await this.userRepo.findByUsername(username);
    if (!currentUser) return null;

    const article = await this.articleRepo.create(
      title,
      description,
      body,
      tagList,
      username
    );

    return { article, currentUser };
  }
}
