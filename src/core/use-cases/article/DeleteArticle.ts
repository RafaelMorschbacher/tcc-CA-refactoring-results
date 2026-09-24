import { ArticleAggregate } from "../../entities/article";
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../entities/errors";
import { UserAggregate } from "../../entities/user";
import { ArticleRepository } from "../../ports/ArticleRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface ArticleOutput {
  article: ArticleAggregate;
  currentUser: UserAggregate;
}

/** Deletes an article, enforcing that the requester is its author. */
export default class DeleteArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    slug: string,
    currentUsername: string | undefined
  ): Promise<ArticleOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError();

    const existing = await this.articles.findBySlug(slug);
    if (!existing) throw new NotFoundError("article not found");
    if (existing.authorUsername !== currentUser.username)
      throw new ForbiddenError();

    const article = await this.articles.delete(slug);
    return { article, currentUser };
  }
}
