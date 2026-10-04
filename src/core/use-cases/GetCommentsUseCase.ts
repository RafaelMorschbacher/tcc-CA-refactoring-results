import { CommentRepository } from '../ports/CommentRepository';
import { ArticleRepository } from '../ports/ArticleRepository';

export class GetCommentsUseCase {
  constructor(
    private commentRepository: CommentRepository,
    private articleRepository: ArticleRepository,
  ) {}

  async execute(articleSlug: string): Promise<any[]> {
    const article = await this.articleRepository.findBySlug(articleSlug);
    if (!article) {
      throw new Error('Article not found');
    }

    return this.commentRepository.findByArticleSlug(articleSlug);
  }
}
