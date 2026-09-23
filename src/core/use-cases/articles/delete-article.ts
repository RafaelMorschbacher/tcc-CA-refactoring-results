import { Article } from "../../entities/article";
import { User } from "../../entities/user";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "../../errors";
import { ArticleRepository } from "../../ports/article-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Deletes an article owned by the authenticated user.
 */
export class DeleteArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    slug: string
  ): Promise<{ article: Article; viewer: User }> {
    const viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new UnauthorizedError();

    const existing = await this.articles.getBySlug(slug);
    if (!existing) throw new NotFoundError();
    if (existing.authorUsername !== viewer.username)
      throw new ForbiddenError();

    const article = await this.articles.delete(slug);
    return { article, viewer };
  }
}
