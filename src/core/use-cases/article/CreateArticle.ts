import { ArticleAggregate } from "../../entities/article";
import { UnauthorizedError } from "../../entities/errors";
import { UserAggregate } from "../../entities/user";
import { ArticleRepository } from "../../ports/ArticleRepository";
import { TagRepository } from "../../ports/TagRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface CreateArticleInput {
  title: string;
  description: string;
  body: string;
  tagList?: string[];
}

export interface ArticleOutput {
  article: ArticleAggregate;
  currentUser: UserAggregate;
}

/** Creates an article authored by the authenticated user. */
export default class CreateArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository,
    private readonly tags: TagRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    input: CreateArticleInput
  ): Promise<ArticleOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError();

    const tags =
      input.tagList && input.tagList.length > 0
        ? await this.tags.createMany(input.tagList)
        : [];

    const article = await this.articles.create(
      { title: input.title, description: input.description, body: input.body },
      tags,
      currentUser.username
    );

    return { article, currentUser };
  }
}
