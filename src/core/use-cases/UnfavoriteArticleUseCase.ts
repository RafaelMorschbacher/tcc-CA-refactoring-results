import { ArticleRepository } from '../ports/ArticleRepository';

export class UnfavoriteArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(slug: string, username: string): Promise<any> {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new Error('Article not found');
    }

    await this.articleRepository.unfavorite(slug, username);
    return this.articleRepository.findBySlug(slug);
  }
}
