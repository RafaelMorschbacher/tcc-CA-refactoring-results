import { ArticleRepository } from '../ports/ArticleRepository';

export class GetArticleFeedUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(
    username: string,
    limit?: number,
    offset?: number,
  ): Promise<{ articles: any[]; count: number }> {
    return this.articleRepository.getFeed(username, limit, offset);
  }
}
