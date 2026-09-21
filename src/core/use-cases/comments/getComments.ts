import type { ICommentRepository } from "../../ports/ICommentRepository";
import type { IUserRepository } from "../../ports/IUserRepository";
import type { CommentWithAuthor } from "../../entities/comment";
import type { UserWithRelations } from "../../entities/user";

export function createGetCommentsUseCase(
  commentRepo: ICommentRepository,
  userRepo: IUserRepository
) {
  return async (
    articleSlug: string,
    currentUsername?: string
  ): Promise<{
    comments: CommentWithAuthor[];
    currentUser: UserWithRelations | null;
  }> => {
    const currentUser = currentUsername
      ? await userRepo.findByUsername(currentUsername)
      : null;
    const comments = await commentRepo.findAllByArticle(
      articleSlug,
      currentUsername
    );
    return { comments, currentUser };
  };
}
