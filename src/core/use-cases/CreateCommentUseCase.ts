import { Comment } from '../entities/Comment';
import { CommentRepository } from '../ports/CommentRepository';
import { ArticleRepository } from '../ports/ArticleRepository';

export class CreateCommentUseCase {
  constructor(
    private commentRepository: CommentRepository,
    private articleRepository: ArticleRepository,
  ) {}

  async execute(
    articleSlug: string,
    body: string,
    authorUsername: string,
  ): Promise<any> {
    const article = await this.articleRepository.findBySlug(articleSlug);
    if (!article) {
      throw new Error('Article not found');
    }

    const comment = Comment.create(0, body, authorUsername, articleSlug);
    return this.commentRepository.create(comment);
  }
}
