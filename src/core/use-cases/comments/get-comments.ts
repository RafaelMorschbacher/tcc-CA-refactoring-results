import { Comment } from "../../entities/comment";
import { User } from "../../entities/user";
import { CommentRepository } from "../../ports/comment-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Lists the comments of an article, optionally from a viewer's perspective.
 */
export class GetComments {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(
    slug: string,
    currentUsername?: string
  ): Promise<{ comments: Comment[]; viewer: User | null }> {
    const viewer = await this.users.getByUsername(currentUsername);
    const comments = await this.comments.getByArticle(slug, viewer?.username);
    return { comments, viewer };
  }
}
