import type { CommentWithAuthor } from "../../core/entities/comment";
import { presentProfile } from "./profilePresenter";

export function presentComment(
  comment: CommentWithAuthor,
  currentUsername?: string
) {
  return {
    id: comment.id,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    body: comment.body,
    author: presentProfile(comment.author, currentUsername),
  };
}
