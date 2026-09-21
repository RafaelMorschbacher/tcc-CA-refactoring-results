import type { ICommentRepository } from "../../ports/commentRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { CommentFull } from "../../entities/comment";
import type { UserWithRelations } from "../../entities/user";

export interface DeleteCommentResult {
  comment: CommentFull;
  currentUser: UserWithRelations;
}

export class DeleteCommentUseCase {
  constructor(
    private readonly commentRepo: ICommentRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    username: string,
    slug: string,
    id: number
  ): Promise<DeleteCommentResult | null> {
    const currentUser = await this.userRepo.findByUsername(username);
    if (!currentUser) return null;

    const comment = await this.commentRepo.delete(id, username);
    return { comment, currentUser };
  }
}
