import type { PrismaClient } from "@prisma/client";
import { CommentAggregate } from "../../core/entities/comment";
import { CommentRepository } from "../../core/ports/CommentRepository";
import { toCommentAggregate } from "./prismaMappers";

/** Prisma-backed implementation of {@link CommentRepository}. */
export default class PrismaCommentRepository implements CommentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    slug: string,
    body: string,
    authorUsername: string
  ): Promise<CommentAggregate> {
    const comment = await this.prisma.comment.create({
      data: { body, authorUsername, articleSlug: slug },
      include: { author: { include: { followedBy: true } } },
    });
    return toCommentAggregate(comment);
  }

  async findByArticle(
    slug: string,
    currentUsername?: string
  ): Promise<CommentAggregate[]> {
    const comments = await this.prisma.comment.findMany({
      where: { articleSlug: slug },
      include: {
        author: {
          include: { followedBy: { where: { username: currentUsername } } },
        },
      },
    });
    return comments.map(toCommentAggregate);
  }

  async delete(
    slug: string,
    id: number,
    currentUsername: string
  ): Promise<CommentAggregate | null> {
    // Reject deletion unless the requester authored the comment. This throws a
    // known "not found" error when the pairing does not exist, which the HTTP
    // layer maps to the same response as the original implementation.
    await this.prisma.comment.findFirstOrThrow({
      where: { id, authorUsername: currentUsername },
      include: { author: true },
    });

    const deletedComment = await this.prisma.comment.delete({
      where: { id },
      include: {
        author: {
          include: { followedBy: { where: { username: currentUsername } } },
        },
      },
    });
    return toCommentAggregate(deletedComment);
  }
}
