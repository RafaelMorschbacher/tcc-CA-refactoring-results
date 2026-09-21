import type { PrismaClient } from "@prisma/client";
import type { ICommentRepository } from "../../core/ports/ICommentRepository";
import type { CommentWithAuthor } from "../../core/entities/comment";

function mapComment(comment: {
  id: number;
  body: string;
  createdAt: Date;
  updatedAt: Date;
  authorUsername: string;
  articleSlug: string;
  author: {
    username: string;
    bio: string | null;
    image: string | null;
    followedBy: Array<{ username: string }>;
  };
}): CommentWithAuthor {
  return {
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    authorUsername: comment.authorUsername,
    articleSlug: comment.articleSlug,
    author: {
      username: comment.author.username,
      bio: comment.author.bio,
      image: comment.author.image,
      followedBy: comment.author.followedBy.map((u) => ({ username: u.username })),
    },
  };
}

export class PrismaCommentRepository implements ICommentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    articleSlug: string,
    body: string,
    authorUsername: string,
    viewerUsername: string
  ): Promise<CommentWithAuthor> {
    const comment = await this.prisma.comment.create({
      data: { body, authorUsername, articleSlug },
      include: {
        author: {
          include: { followedBy: { where: { username: viewerUsername } } },
        },
      },
    });
    return mapComment(comment);
  }

  async findAllByArticle(
    articleSlug: string,
    viewerUsername?: string
  ): Promise<CommentWithAuthor[]> {
    const comments = await this.prisma.comment.findMany({
      where: { articleSlug },
      include: {
        author: {
          include: {
            followedBy: viewerUsername
              ? { where: { username: viewerUsername } }
              : { where: { username: "" } },
          },
        },
      },
    });
    return comments.map(mapComment);
  }

  async delete(id: number, authorUsername: string): Promise<CommentWithAuthor> {
    await this.prisma.comment.findFirstOrThrow({
      where: { id, authorUsername },
    });
    const comment = await this.prisma.comment.delete({
      where: { id },
      include: {
        author: {
          include: { followedBy: { where: { username: authorUsername } } },
        },
      },
    });
    return mapComment(comment);
  }
}
