import { Article } from "../entities";
import { ArticleRepository } from "../ports";

export class GetArticleFeedUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(limit: number = 20, offset: number = 0, viewerUsername: string): Promise<{ articles: Article[]; articlesCount: number }> {
    return this.articleRepository.feed(limit, offset, viewerUsername);
  }
}
