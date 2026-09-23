import { Article } from "../../../core/entities/article";
import { Comment } from "../../../core/entities/comment";
import { Profile, User } from "../../../core/entities/user";

/**
 * Structural shapes of the Prisma rows this adapter reads. They describe only
 * the fields the mappers consume; Prisma's richer result types are assignable
 * to them.
 */
interface UserRow {
  username: string;
  email: string;
  password: string;
  bio: string | null;
  image: string | null;
  follows?: { username: string }[];
  followedBy?: { username: string }[];
  favorites?: { slug: string }[];
}

interface AuthorRow {
  username: string;
  bio: string | null;
  image: string | null;
  followedBy: { username: string }[];
}

interface ArticleRow {
  slug: string;
  title: string;
  description: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
  authorUsername: string;
  tagList: { tagName: string }[];
  _count: { favoritedBy: number };
  author: AuthorRow;
}

interface CommentRow {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  body: string;
  author: AuthorRow;
}

export function toUser(row: UserRow): User {
  return {
    username: row.username,
    email: row.email,
    password: row.password,
    bio: row.bio,
    image: row.image,
    followsUsernames: (row.follows ?? []).map((u) => u.username),
    followedByUsernames: (row.followedBy ?? []).map((u) => u.username),
    favoriteSlugs: (row.favorites ?? []).map((a) => a.slug),
  };
}

export function toProfile(row: {
  username: string;
  bio: string | null;
  image: string | null;
  followedBy: { username: string }[];
}): Profile {
  return {
    username: row.username,
    bio: row.bio,
    image: row.image,
    followedByUsernames: row.followedBy.map((u) => u.username),
  };
}

export function toArticle(row: ArticleRow): Article {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    body: row.body,
    tagList: row.tagList.map((t) => t.tagName),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    favoritesCount: row._count.favoritedBy,
    authorUsername: row.authorUsername,
    author: {
      username: row.author.username,
      bio: row.author.bio,
      image: row.author.image,
      followedByUsernames: row.author.followedBy.map((u) => u.username),
    },
  };
}

export function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    body: row.body,
    author: {
      username: row.author.username,
      bio: row.author.bio,
      image: row.author.image,
      followedByUsernames: row.author.followedBy.map((u) => u.username),
    },
  };
}
