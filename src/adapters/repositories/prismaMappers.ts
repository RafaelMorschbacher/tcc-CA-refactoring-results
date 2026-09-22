import {
  Article as PrismaArticle,
  Comment as PrismaComment,
  Tag as PrismaTag,
  User as PrismaUser,
} from "@prisma/client";
import { Article } from "../../core/entities/article";
import { Comment } from "../../core/entities/comment";
import { User } from "../../core/entities/user";

type PrismaUserRecord = PrismaUser & {
  follows?: { username: string }[];
  followedBy?: { username: string }[];
  favorites?: { slug: string }[];
};

type PrismaArticleRecord = PrismaArticle & {
  tagList: PrismaTag[];
  author: PrismaUserRecord;
  _count: { favoritedBy: number };
};

type PrismaCommentRecord = PrismaComment & {
  author: PrismaUserRecord;
};

/** Maps a Prisma user record (with optional relations) to a domain User. */
export function toUser(record: PrismaUserRecord): User {
  return {
    username: record.username,
    email: record.email,
    password: record.password,
    bio: record.bio,
    image: record.image,
    follows: (record.follows ?? []).map((u) => u.username),
    followedBy: (record.followedBy ?? []).map((u) => u.username),
    favorites: (record.favorites ?? []).map((a) => a.slug),
  };
}

/** Maps a Prisma article record to a domain Article. */
export function toArticle(record: PrismaArticleRecord): Article {
  return {
    slug: record.slug,
    title: record.title,
    description: record.description,
    body: record.body,
    tagList: record.tagList.map((t) => t.tagName),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    authorUsername: record.authorUsername,
    author: toUser(record.author),
    favoritesCount: record._count.favoritedBy,
  };
}

/** Maps a Prisma comment record to a domain Comment. */
export function toComment(record: PrismaCommentRecord): Comment {
  return {
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    body: record.body,
    author: toUser(record.author),
  };
}
