import { Article } from "../entities";
import { ArticleRepository } from "../ports";

export class UnfavoriteArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(slug: string, username: string): Promise<Article> {
    return this.articleRepository.unfavorite(slug, username);
  }
}
