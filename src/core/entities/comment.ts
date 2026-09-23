/**
 * Author information carried alongside a comment.
 */
export interface CommentAuthor {
  username: string;
  bio: string | null;
  image: string | null;
  /** Usernames known to follow this author. */
  followedByUsernames: string[];
}

/**
 * Enterprise business object representing a comment on an article.
 */
export interface Comment {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  body: string;
  author: CommentAuthor;
}
