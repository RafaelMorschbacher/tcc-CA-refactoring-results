import { ArticleRepository } from '../ports/ArticleRepository';

export class FavoriteArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(slug: string, username: string): Promise<any> {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new Error('Article not found');
    }

    await this.articleRepository.favorite(slug, username);
    return this.articleRepository.findBySlug(slug);
  }
}
