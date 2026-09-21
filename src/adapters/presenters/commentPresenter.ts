import type { CommentFull } from "../../core/entities/comment";
import type { User } from "../../core/entities/user";

export function commentPresenter(
  comment: CommentFull,
  currentUser?: User | null
) {
  const following = currentUser
    ? comment.author.followedBy.some(
        (u) => u.username === currentUser.username
      )
    : false;

  return {
    id: comment.id,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    body: comment.body,
    author: {
      username: comment.author.username,
      bio: comment.author.bio,
      image: comment.author.image,
      following,
    },
  };
}
