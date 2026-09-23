import { Comment } from "../../core/entities/comment";
import { User } from "../../core/entities/user";
import { profileView } from "./profile-presenter";

/**
 * Serializes a comment into the public JSON shape.
 */
export function commentView(comment: Comment, viewer?: User | null) {
  return {
    id: comment.id,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    body: comment.body,
    author: profileView(comment.author, viewer),
  };
}
