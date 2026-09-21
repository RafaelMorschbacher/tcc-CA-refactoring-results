import type { UserProfile } from "./user";

export interface Comment {
  id: number;
  body: string;
  createdAt: Date;
  updatedAt: Date;
  authorUsername: string;
  articleSlug: string;
}

export interface CommentWithAuthor extends Comment {
  author: UserProfile;
}
