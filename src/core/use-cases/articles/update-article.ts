import { Article } from "../../entities/article";
import { User } from "../../entities/user";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "../../errors";
import {
  ArticleRepository,
  ArticleUpdateInput,
} from "../../ports/article-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Updates an article owned by the authenticated user.
 */
export class UpdateArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    slug: string,
    input: ArticleUpdateInput
  ): Promise<{ article: Article; viewer: User }> {
    const viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new UnauthorizedError();

    const existing = await this.articles.getBySlug(slug);
    if (!existing) throw new NotFoundError();
    if (existing.authorUsername !== viewer.username)
      throw new ForbiddenError();

    const article = await this.articles.update(slug, input);
    return { article, viewer };
  }
}
