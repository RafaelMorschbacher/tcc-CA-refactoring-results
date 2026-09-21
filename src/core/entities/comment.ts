import { User } from "./user";

export interface Comment {
  id: number;
  body: string;
  authorUsername: string;
  articleSlug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommentAuthor extends User {
  followedBy: User[];
}

export interface CommentWithRelations extends Comment {
  author: CommentAuthor;
}
