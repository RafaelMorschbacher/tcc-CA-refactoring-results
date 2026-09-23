import { Comment } from "../../entities/comment";
import { User } from "../../entities/user";
import { UnauthorizedError } from "../../errors";
import { CommentRepository } from "../../ports/comment-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Adds a comment authored by the authenticated user to an article.
 */
export class CreateComment {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    slug: string,
    body: string
  ): Promise<{ comment: Comment; viewer: User }> {
    const viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new UnauthorizedError();

    const comment = await this.comments.create(slug, body, viewer.username);
    return { comment, viewer };
  }
}
