import { User } from "./user";

/**
 * Enterprise business object representing a comment on an article.
 */
export interface Comment {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  body: string;
  author: User;
}
