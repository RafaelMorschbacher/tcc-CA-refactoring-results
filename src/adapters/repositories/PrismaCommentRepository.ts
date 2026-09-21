import { PrismaClient } from "@prisma/client";
import { Comment } from "../../core/entities";
import { CommentRepository } from "../../core/ports";

export class PrismaCommentRepository implements CommentRepository {
  constructor(private prisma: PrismaClient) {}

  async create(body: string, authorUsername: string, articleSlug: string): Promise<Comment> {
    const comment = await this.prisma.comment.create({
      data: { body, authorUsername, articleSlug },
      include: {
        author: { include: { followedBy: true } },
      },
    });

    return this.mapToEntity(comment, authorUsername);
  }

  async findByArticle(articleSlug: string, viewerUsername?: string): Promise<Comment[]> {
    const comments = await this.prisma.comment.findMany({
      where: { articleSlug },
      include: {
        author: {
          include: { followedBy: viewerUsername ? { where: { username: viewerUsername } } : false },
        },
      },
    });

    return comments.map((c) => this.mapToEntity(c, viewerUsername));
  }

  async delete(id: number, authorUsername: string): Promise<Comment> {
    await this.prisma.comment.findFirstOrThrow({
      where: { id, authorUsername },
      include: { author: true },
    });

    const deletedComment = await this.prisma.comment.delete({
      where: { id },
      include: {
        author: {
          include: { followedBy: { where: { username: authorUsername } } },
        },
      },
    });
    return this.mapToEntity(deletedComment, authorUsername);
  }

  private mapToEntity(prismaComment: any, viewerUsername?: string): Comment {
    const following = viewerUsername
      ? prismaComment.author.followedBy.some((u: any) => u.username === viewerUsername)
      : false;

    return new Comment(
      prismaComment.id,
      prismaComment.createdAt,
      prismaComment.updatedAt,
      prismaComment.body,
      prismaComment.authorUsername,
      prismaComment.articleSlug,
      {
        username: prismaComment.author.username,
        bio: prismaComment.author.bio,
        image: prismaComment.author.image,
        following,
      }
    );
  }
}
