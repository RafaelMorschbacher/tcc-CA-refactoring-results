import type { Tag } from "./tag";
import type { UserProfile } from "./user";

export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
  authorUsername: string;
}

export interface ArticleWithDetails extends Article {
  tagList: Tag[];
  author: UserProfile;
  favoritesCount: number;
}
