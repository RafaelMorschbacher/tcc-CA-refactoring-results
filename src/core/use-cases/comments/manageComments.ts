import { Comment } from "../../entities/comment";
import { User } from "../../entities/user";
import { UnauthorizedError } from "../../entities/errors";
import { CommentRepository } from "../../ports/comment-repository";
import { UserRepository } from "../../ports/user-repository";

export interface CommentResult {
  comment: Comment;
  currentUser?: User;
}

export interface CommentListResult {
  comments: Comment[];
  currentUser?: User;
}

export class CreateComment {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(
    slug: string,
    username: string | undefined,
    body: string
  ): Promise<CommentResult> {
    const currentUser = await this.users.getByUsername(username ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");
    const comment = await this.comments.create(slug, body, currentUser.username);
    return { comment, currentUser };
  }
}

export class GetComments {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(slug: string, username?: string): Promise<CommentListResult> {
    const currentUser = username ? await this.users.getByUsername(username) : null;
    const comments = await this.comments.getByArticle(
      slug,
      currentUser?.username
    );
    return { comments, currentUser: currentUser ?? undefined };
  }
}

export class DeleteComment {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(
    slug: string,
    id: number,
    username?: string
  ): Promise<CommentResult> {
    const currentUser = await this.users.getByUsername(username ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");
    const comment = await this.comments.delete(slug, id, currentUser.username);
    return { comment, currentUser };
  }
}
