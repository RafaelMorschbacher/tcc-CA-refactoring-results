import { Article } from '../entities/Article';
import { ArticleRepository } from '../ports/ArticleRepository';
import { TagRepository } from '../ports/TagRepository';
import { SlugGenerator } from '../ports/SlugGenerator';
import { UserRepository } from '../ports/UserRepository';

export class CreateArticleUseCase {
  constructor(
    private articleRepository: ArticleRepository,
    private tagRepository: TagRepository,
    private slugGenerator: SlugGenerator,
    private userRepository: UserRepository,
  ) {}

  async execute(
    title: string,
    description: string,
    body: string,
    authorUsername: string,
    tagList?: string[],
  ): Promise<any> {
    const author = await this.userRepository.findByUsername(authorUsername);
    if (!author) {
      throw new Error('Author not found');
    }

    const slug = this.slugGenerator.generate(title);

    let tags: any[] = [];
    if (tagList && tagList.length > 0) {
      tags = await this.tagRepository.findOrCreateByNames(tagList);
    }

    const article = Article.create(slug, title, description, body, authorUsername, tagList || []);
    return this.articleRepository.create(article, tags);
  }
}
