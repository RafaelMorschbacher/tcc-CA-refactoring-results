import { ArticleRepository } from '../ports/ArticleRepository';

export class UpdateArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(
    slug: string,
    authorUsername: string,
    updates: { title?: string; description?: string; body?: string },
  ): Promise<any> {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new Error('Article not found');
    }

    if (article.authorUsername !== authorUsername) {
      throw new Error('You do not have permission to update this article');
    }

    return this.articleRepository.update(slug, updates);
  }
}
