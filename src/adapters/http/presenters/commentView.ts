import { CommentAggregate } from "../../../core/entities/comment";
import profileView, { ProfileViewer } from "./profileView";

/** Maps a domain comment aggregate into the RealWorld `comment` payload. */
export default function commentView(
  comment: CommentAggregate,
  viewer?: ProfileViewer
) {
  return {
    id: comment.id,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    body: comment.body,
    author: profileView(comment.author, viewer),
  };
}
