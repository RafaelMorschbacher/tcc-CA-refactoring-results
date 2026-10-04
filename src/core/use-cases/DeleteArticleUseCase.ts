import { ArticleRepository } from '../ports/ArticleRepository';

export class DeleteArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(slug: string, authorUsername: string): Promise<void> {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new Error('Article not found');
    }

    if (article.authorUsername !== authorUsername) {
      throw new Error('You do not have permission to delete this article');
    }

    await this.articleRepository.delete(slug);
  }
}
