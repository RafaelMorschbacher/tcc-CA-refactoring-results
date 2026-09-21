import { Article } from "../entities";
import { ArticleRepository } from "../ports";

export class GetArticleUseCase {
  constructor(private articleRepository: ArticleRepository) {}

  async execute(slug: string, viewerUsername?: string): Promise<Article> {
    const article = await this.articleRepository.findBySlug(slug, viewerUsername);
    if (!article) throw new Error("Article not found");
    return article;
  }
}
