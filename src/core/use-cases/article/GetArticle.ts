import { ArticleAggregate } from "../../entities/article";
import { NotFoundError } from "../../entities/errors";
import { UserAggregate } from "../../entities/user";
import { ArticleRepository } from "../../ports/ArticleRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface ArticleOutput {
  article: ArticleAggregate;
  currentUser: UserAggregate | null;
}

/** Fetches a single article as seen by an optional authenticated viewer. */
export default class GetArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    slug: string,
    currentUsername: string | undefined
  ): Promise<ArticleOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");

    const article = await this.articles.findBySlug(slug);
    if (!article) throw new NotFoundError("article not found");

    return { article, currentUser };
  }
}
