import type { User } from "./user";

export interface CommentAuthor extends Omit<User, "password"> {
  followedBy: { username: string }[];
}

export interface CommentFull {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  body: string;
  articleSlug: string;
  authorUsername: string;
  author: CommentAuthor;
}
