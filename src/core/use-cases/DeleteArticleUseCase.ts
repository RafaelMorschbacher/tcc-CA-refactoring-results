import { Article } from "../entities";
import { ArticleRepository } from "../ports";

export class DeleteArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(slug: string, authorUsername: string): Promise<Article> {
    return this.articleRepository.delete(slug, authorUsername);
  }
}
