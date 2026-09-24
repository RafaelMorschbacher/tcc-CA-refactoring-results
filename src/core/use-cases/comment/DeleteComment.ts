import { CommentAggregate } from "../../entities/comment";
import { InternalError, UnauthorizedError } from "../../entities/errors";
import { UserAggregate } from "../../entities/user";
import { CommentRepository } from "../../ports/CommentRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface CommentOutput {
  comment: CommentAggregate;
  currentUser: UserAggregate;
}

/** Deletes a comment, enforcing (in the repository) that the requester owns it. */
export default class DeleteComment {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(
    slug: string,
    id: number,
    currentUsername: string | undefined
  ): Promise<CommentOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError();

    const comment = await this.comments.delete(slug, id, currentUser.username);
    if (!comment) throw new InternalError();

    return { comment, currentUser };
  }
}
