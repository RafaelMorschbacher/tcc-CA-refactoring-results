import { CommentAggregate } from "../../entities/comment";
import { UnauthorizedError } from "../../entities/errors";
import { UserAggregate } from "../../entities/user";
import { CommentRepository } from "../../ports/CommentRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface CommentOutput {
  comment: CommentAggregate;
  currentUser: UserAggregate;
}

/** Adds a comment to an article on behalf of the authenticated user. */
export default class CreateComment {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(
    slug: string,
    body: string,
    currentUsername: string | undefined
  ): Promise<CommentOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError();

    const comment = await this.comments.create(
      slug,
      body,
      currentUser.username
    );

    return { comment, currentUser };
  }
}
