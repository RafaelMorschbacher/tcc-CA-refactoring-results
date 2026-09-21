import type { Tag } from "./tag";
import type { User } from "./user";

export interface ArticleAuthor extends Omit<User, "password"> {
  followedBy: { username: string }[];
}

export interface ArticleFull {
  slug: string;
  title: string;
  description: string;
  body: string;
  authorUsername: string;
  tagList: Tag[];
  author: ArticleAuthor;
  favoritesCount: number;
  createdAt: Date;
  updatedAt: Date;
}
