import { ArticleRepository } from '../ports/ArticleRepository';

export class GetArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(slug: string): Promise<any> {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new Error('Article not found');
    }
    return article;
  }
}
