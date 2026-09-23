import { Article } from "../../entities/article";
import { User } from "../../entities/user";
import { NotFoundError } from "../../errors";
import { ArticleRepository } from "../../ports/article-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Retrieves a single article by slug, optionally from a viewer's perspective.
 */
export class GetArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    slug: string,
    currentUsername?: string
  ): Promise<{ article: Article; viewer: User | null }> {
    const viewer = await this.users.getByUsername(currentUsername);

    const article = await this.articles.getBySlug(slug);
    if (!article) throw new NotFoundError();

    return { article, viewer };
  }
}
