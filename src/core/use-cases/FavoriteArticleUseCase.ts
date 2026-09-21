import { Article } from "../entities";
import { ArticleRepository } from "../ports";

export class FavoriteArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(slug: string, username: string): Promise<Article> {
    return this.articleRepository.favorite(slug, username);
  }
}
