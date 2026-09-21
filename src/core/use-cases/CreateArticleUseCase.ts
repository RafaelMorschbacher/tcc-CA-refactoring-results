import { Article } from "../entities";
import { ArticleRepository, SlugGenerator } from "../ports";

export class CreateArticleUseCase {
  constructor(
    private articleRepository: ArticleRepository,
    private slugGenerator: SlugGenerator
  ) {}

  async execute(
    title: string,
    description: string,
    body: string,
    authorUsername: string,
    tagList: string[] = []
  ): Promise<Article> {
    const slug = this.slugGenerator.generate(title);
    return this.articleRepository.create(slug, title, description, body, authorUsername, tagList);
  }
}
