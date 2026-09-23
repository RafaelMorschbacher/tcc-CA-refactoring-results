import { Article } from "../../entities/article";
import { User } from "../../entities/user";
import { InternalError, NotFoundError, UnauthorizedError } from "../../errors";
import { ArticleRepository } from "../../ports/article-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Removes the authenticated user's favorite mark from an article and returns
 * the refreshed article and viewer.
 */
export class UnfavoriteArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    slug: string
  ): Promise<{ article: Article; viewer: User }> {
    let viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new UnauthorizedError();

    const article = await this.articles.unfavorite(viewer.username, slug);
    if (!article) throw new NotFoundError();

    // Reload the viewer so its favorites reflect the change just made.
    viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new InternalError();

    return { article, viewer };
  }
}
