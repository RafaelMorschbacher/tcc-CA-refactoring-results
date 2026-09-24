import { ProfileWithFollowers } from "./user";

/** Enterprise business object for the "comment" concept. Pure domain type. */
export interface Comment {
  id: number;
  body: string;
  authorUsername: string;
  articleSlug: string;
  createdAt: Date;
  updatedAt: Date;
}

/** A comment together with its author rendered as a profile with followers. */
export interface CommentAggregate extends Comment {
  author: ProfileWithFollowers;
}
