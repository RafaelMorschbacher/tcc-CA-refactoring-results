import { Comment } from "../../entities/comment";
import { User } from "../../entities/user";
import { InternalError, UnauthorizedError } from "../../errors";
import { CommentRepository } from "../../ports/comment-repository";
import { UserRepository } from "../../ports/user-repository";

/**
 * Deletes a comment owned by the authenticated user.
 */
export class DeleteComment {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(
    currentUsername: string | undefined,
    slug: string,
    id: number
  ): Promise<{ comment: Comment; viewer: User }> {
    const viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new UnauthorizedError();

    const comment = await this.comments.delete(slug, id, viewer.username);
    if (!comment) throw new InternalError();

    return { comment, viewer };
  }
}
