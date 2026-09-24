import { CommentAggregate } from "../../entities/comment";
import { UserAggregate } from "../../entities/user";
import { CommentRepository } from "../../ports/CommentRepository";
import { UserRepository } from "../../ports/UserRepository";

export interface CommentsOutput {
  comments: CommentAggregate[];
  currentUser: UserAggregate | null;
}

/** Lists the comments of an article for an optional authenticated viewer. */
export default class GetComments {
  constructor(
    private readonly users: UserRepository,
    private readonly comments: CommentRepository
  ) {}

  async execute(
    slug: string,
    currentUsername: string | undefined
  ): Promise<CommentsOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");

    const comments = await this.comments.findByArticle(
      slug,
      currentUser?.username
    );

    return { comments, currentUser };
  }
}
