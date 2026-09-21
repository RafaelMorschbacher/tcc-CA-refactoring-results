import type { ICommentRepository } from "../../ports/commentRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { CommentFull } from "../../entities/comment";
import type { UserWithRelations } from "../../entities/user";

export interface GetCommentsResult {
  comments: CommentFull[];
  currentUser: UserWithRelations | null;
}

export class GetCommentsUseCase {
  constructor(
    private readonly commentRepo: ICommentRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    slug: string,
    currentUsername?: string
  ): Promise<GetCommentsResult> {
    const currentUser = currentUsername
      ? await this.userRepo.findByUsername(currentUsername)
      : null;

    const comments = await this.commentRepo.findByArticle(
      slug,
      currentUsername
    );

    return { comments, currentUser };
  }
}
