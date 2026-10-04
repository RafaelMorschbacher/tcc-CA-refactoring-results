import { ArticleRepository } from '../ports/ArticleRepository';

export class ListArticlesUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(filters: {
    tag?: string;
    authorUsername?: string;
    favorited?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ articles: any[]; count: number }> {
    return this.articleRepository.findMany(filters);
  }
}
