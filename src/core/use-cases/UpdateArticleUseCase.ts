import { Article } from "../entities";
import { ArticleRepository } from "../ports";

export class UpdateArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(
    slug: string,
    authorUsername: string,
    title?: string,
    description?: string,
    body?: string
  ): Promise<Article> {
    return this.articleRepository.update(slug, authorUsername, title, description, body);
  }
}
