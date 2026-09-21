import { CommentWithRelations } from "../../core/entities/comment";
import { User } from "../../core/entities/user";
import { profilePresenter } from "./profilePresenter";

export function commentPresenter(
  comment: CommentWithRelations,
  currentUser?: User | null
) {
  return {
    id: comment.id,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    body: comment.body,
    author: profilePresenter(comment.author, currentUser),
  };
}
