import type { ICommentRepository } from "../../ports/commentRepository";
import type { IUserRepository } from "../../ports/userRepository";
import type { CommentFull } from "../../entities/comment";
import type { UserWithRelations } from "../../entities/user";

export interface CreateCommentResult {
  comment: CommentFull;
  currentUser: UserWithRelations;
}

export class CreateCommentUseCase {
  constructor(
    private readonly commentRepo: ICommentRepository,
    private readonly userRepo: IUserRepository
  ) {}

  async execute(
    username: string,
    slug: string,
    body: string
  ): Promise<CreateCommentResult | null> {
    const currentUser = await this.userRepo.findByUsername(username);
    if (!currentUser) return null;

    const comment = await this.commentRepo.create(slug, body, username);
    return { comment, currentUser };
  }
}
