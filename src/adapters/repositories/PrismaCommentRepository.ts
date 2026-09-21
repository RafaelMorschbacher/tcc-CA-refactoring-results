import { PrismaClient } from "@prisma/client";
import { CommentWithRelations } from "../../core/entities/comment";
import { ICommentRepository } from "../../core/ports/ICommentRepository";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toComment(raw: any): CommentWithRelations {
  return {
    id: raw.id,
    body: raw.body,
    authorUsername: raw.authorUsername,
    articleSlug: raw.articleSlug,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    author: raw.author,
  };
}

export class PrismaCommentRepository implements ICommentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByArticle(slug: string, viewerUsername?: string): Promise<CommentWithRelations[]> {
    const comments = await this.prisma.comment.findMany({
      where: { articleSlug: slug },
      include: {
        author: {
          include: {
            followedBy: viewerUsername ? { where: { username: viewerUsername } } : true,
          },
        },
      },
    });
    return comments.map(toComment);
  }

  async create(slug: string, content: string, authorUsername: string): Promise<CommentWithRelations> {
    const comment = await this.prisma.comment.create({
      data: { body: content, authorUsername, articleSlug: slug },
      include: { author: { include: { followedBy: true } } },
    });
    return toComment(comment);
  }

  async delete(slug: string, id: number, authorUsername: string): Promise<CommentWithRelations> {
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
    return toComment(comment);
  }
}
