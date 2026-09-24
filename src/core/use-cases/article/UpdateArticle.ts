import { ArticleAggregate } from "../../entities/article";
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../entities/errors";
import { UserAggregate } from "../../entities/user";
import {
  ArticleRepository,
  ArticleUpdateData,
} from "../../ports/ArticleRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface ArticleOutput {
  article: ArticleAggregate;
  currentUser: UserAggregate;
}

/** Updates an article, enforcing that the requester is its author. */
export default class UpdateArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    slug: string,
    currentUsername: string | undefined,
    data: ArticleUpdateData
  ): Promise<ArticleOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError();

    const existing = await this.articles.findBySlug(slug);
    if (!existing) throw new NotFoundError("article not found");
    if (existing.authorUsername !== currentUser.username)
      throw new ForbiddenError();

    const article = await this.articles.update(slug, data);
    return { article, currentUser };
  }
}
