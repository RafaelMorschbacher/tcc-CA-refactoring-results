import { ArticleAggregate } from "../../entities/article";
import {
  InternalError,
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

/** Removes an article from the authenticated user's favorites. */
export default class UnfavoriteArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository
  ) {}

  async execute(
    slug: string,
    currentUsername: string | undefined
  ): Promise<ArticleOutput> {
    let currentUser = await this.users.findByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError();

    const article = await this.articles.unfavorite(currentUser.username, slug);
    if (!article) throw new NotFoundError("article not found");

    // Reload the user so that its favorites reflect the removal.
    currentUser = await this.users.findByUsername(currentUser.username);
    if (!currentUser) throw new InternalError();

    return { article, currentUser };
  }
}
