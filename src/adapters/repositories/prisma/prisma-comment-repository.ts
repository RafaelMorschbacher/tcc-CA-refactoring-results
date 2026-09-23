import type { PrismaClient } from "@prisma/client";
import { Comment } from "../../../core/entities/comment";
import { CommentRepository } from "../../../core/ports/comment-repository";
import { toComment } from "./mappers";

/**
 * Prisma-backed implementation of the {@link CommentRepository} port.
 */
export class PrismaCommentRepository implements CommentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    slug: string,
    body: string,
    authorUsername: string
  ): Promise<Comment> {
    const comment = await this.prisma.comment.create({
      data: { body, authorUsername, articleSlug: slug },
      include: { author: { include: { followedBy: true } } },
    });
    return toComment(comment);
  }

  async getByArticle(
    slug: string,
    currentUsername?: string
  ): Promise<Comment[]> {
    const comments = await this.prisma.comment.findMany({
      where: { articleSlug: slug },
      include: {
        author: {
          include: { followedBy: { where: { username: currentUsername } } },
        },
      },
    });
    return comments.map(toComment);
  }

  async delete(
    slug: string,
    id: number,
    currentUsername: string
  ): Promise<Comment | null> {
    // Ownership guard: rejects when the comment is not authored by the user.
    await this.prisma.comment.findFirstOrThrow({
      where: { id, authorUsername: currentUsername },
      include: { author: true },
    });

    const deleted = await this.prisma.comment.delete({
      where: { id },
      include: {
        author: {
          include: { followedBy: { where: { username: currentUsername } } },
        },
      },
    });
    return toComment(deleted);
  }
}
