import { Article } from "../../entities/article";
import { User } from "../../entities/user";
import { UnauthorizedError } from "../../errors";
import { ArticleRepository } from "../../ports/article-repository";
import { TagRepository } from "../../ports/tag-repository";
import { UserRepository } from "../../ports/user-repository";

export interface CreateArticleInput {
  title: string;
  description: string;
  body: string;
  tagList?: string[];
}

/**
 * Creates an article authored by the authenticated user, ensuring its tags
 * exist beforehand.
 */
export class CreateArticle {
  constructor(
    private readonly users: UserRepository,
    private readonly articles: ArticleRepository,
    private readonly tags: TagRepository
  ) {}

  async execute(
    authorUsername: string | undefined,
    input: CreateArticleInput
  ): Promise<{ article: Article; viewer: User }> {
    const viewer = await this.users.getByUsername(authorUsername);
    if (!viewer) throw new UnauthorizedError();

    let tagNames: string[] = [];
    if (input.tagList && input.tagList.length > 0) {
      const tags = await this.tags.ensure(input.tagList);
      tagNames = tags.map((tag) => tag.name);
    }

    const article = await this.articles.create(
      { title: input.title, description: input.description, body: input.body },
      tagNames,
      viewer.username
    );

    return { article, viewer };
  }
}
