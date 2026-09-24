import { Tag } from "./tag";
import { ProfileWithFollowers } from "./user";

/** Enterprise business object for the "article" concept. Pure domain type. */
export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  authorUsername: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * An article together with the related data required to present it: its author
 * (as a profile with followers), its tags and the number of users that have
 * favorited it.
 */
export interface ArticleAggregate extends Article {
  author: ProfileWithFollowers;
  tagList: Tag[];
  favoritesCount: number;
}
