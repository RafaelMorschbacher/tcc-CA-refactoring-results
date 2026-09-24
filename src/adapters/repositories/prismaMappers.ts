/**
 * Data mappers translating Prisma query results into pure domain aggregates.
 *
 * They live in the interface-adapters layer: they may reference the shapes
 * returned by the Prisma client (an external library), but the domain types
 * they produce carry no knowledge of the ORM. This is the single place where
 * the persistence representation is converted into business entities.
 */
import { ArticleAggregate } from "../../core/entities/article";
import { CommentAggregate } from "../../core/entities/comment";
import { Tag } from "../../core/entities/tag";
import {
  ProfileWithFollowers,
  User,
  UserAggregate,
} from "../../core/entities/user";

/** Minimal scalar shape shared by every persisted user row. */
interface UserRow {
  username: string;
  email: string;
  password: string;
  bio: string | null;
  image: string | null;
}

interface ProfileRow {
  username: string;
  bio: string | null;
  image: string | null;
  followedBy: { username: string }[];
}

interface UserAggregateRow extends UserRow {
  follows: { username: string }[];
  followedBy: { username: string }[];
  favorites: { slug: string }[];
}

interface ArticleRow {
  slug: string;
  title: string;
  description: string;
  body: string;
  authorUsername: string;
  createdAt: Date;
  updatedAt: Date;
  author: ProfileRow;
  tagList: { tagName: string }[];
  _count: { favoritedBy: number };
}

interface CommentRow {
  id: number;
  body: string;
  authorUsername: string;
  articleSlug: string;
  createdAt: Date;
  updatedAt: Date;
  author: ProfileRow;
}

export function toUser(row: UserRow): User {
  return {
    username: row.username,
    email: row.email,
    password: row.password,
    bio: row.bio,
    image: row.image,
  };
}

export function toProfile(row: ProfileRow): ProfileWithFollowers {
  return {
    username: row.username,
    bio: row.bio,
    image: row.image,
    followedBy: row.followedBy.map((u) => ({ username: u.username })),
  };
}

export function toUserAggregate(row: UserAggregateRow): UserAggregate {
  return {
    ...toUser(row),
    follows: row.follows.map((u) => ({ username: u.username })),
    followedBy: row.followedBy.map((u) => ({ username: u.username })),
    favorites: row.favorites.map((a) => ({ slug: a.slug })),
  };
}

export function toTag(row: { tagName: string }): Tag {
  return { tagName: row.tagName };
}

export function toArticleAggregate(row: ArticleRow): ArticleAggregate {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    body: row.body,
    authorUsername: row.authorUsername,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: toProfile(row.author),
    tagList: row.tagList.map(toTag),
    favoritesCount: row._count.favoritedBy,
  };
}

export function toCommentAggregate(row: CommentRow): CommentAggregate {
  return {
    id: row.id,
    body: row.body,
    authorUsername: row.authorUsername,
    articleSlug: row.articleSlug,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: toProfile(row.author),
  };
}
