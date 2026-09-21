import { Comment } from "../../core/entities";

export function presentComment(comment: Comment): object {
  return {
    id: comment.id,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    body: comment.body,
    author: comment.author
      ? {
          username: comment.author.username,
          bio: comment.author.bio,
          image: comment.author.image,
          following: comment.author.following,
        }
      : undefined,
  };
}
