import type { ICommentRepository } from "../../ports/ICommentRepository";
import type { IUserRepository } from "../../ports/IUserRepository";
import type { CommentWithAuthor } from "../../entities/comment";
import type { UserWithRelations } from "../../entities/user";

export function createDeleteCommentUseCase(
  commentRepo: ICommentRepository,
  userRepo: IUserRepository
) {
  return async (
    articleSlug: string,
    commentId: number,
    currentUsername: string
  ): Promise<
    | { status: "unauthorized" }
    | { status: "ok"; comment: CommentWithAuthor; currentUser: UserWithRelations }
  > => {
    const currentUser = await userRepo.findByUsername(currentUsername);
    if (!currentUser) return { status: "unauthorized" };
    const comment = await commentRepo.delete(commentId, currentUsername);
    return { status: "ok", comment, currentUser };
  };
}
