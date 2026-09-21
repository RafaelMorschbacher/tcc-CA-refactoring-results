import { User } from "./user";

export interface ArticleTag {
  tagName: string;
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  authorUsername: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ArticleAuthor extends User {
  followedBy: User[];
}

export interface ArticleWithRelations extends Article {
  tagList: ArticleTag[];
  author: ArticleAuthor;
  favoritesCount: number;
}
