import { Comment } from "../../core/entities/comment";
import { User } from "../../core/entities/user";
import profileViewer from "./profileViewer";

/** Projects a comment into the API response shape. */
export default function commentViewer(comment: Comment, currentUser?: User) {
  return {
    id: comment.id,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    body: comment.body,
    author: profileViewer(comment.author, currentUser),
  };
}
