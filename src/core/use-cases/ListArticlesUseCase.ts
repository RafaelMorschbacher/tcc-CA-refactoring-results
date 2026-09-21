import { Article } from "../entities";
import { ArticleRepository } from "../ports";

export class ListArticlesUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(
    limit: number = 20,
    offset: number = 0,
    tag?: string,
    author?: string,
    favorited?: string,
    viewerUsername?: string
  ): Promise<{ articles: Article[]; articlesCount: number }> {
    return this.articleRepository.list(limit, offset, tag, author, favorited, viewerUsername);
  }
}
