import { Comment } from "../../core/entities/Comment";
import { ICommentRepository } from "../../core/ports/ICommentRepository";
import prismaClient from "../../frameworks/database/prismaClient";

export class PrismaCommentRepository implements ICommentRepository {
  async create(
    body: string,
    articleSlug: string,
    authorId: string
  ): Promise<Comment> {
    const comment = await prismaClient.comment.create({
      data: {
        body,
        articleSlug,
        authorUsername: authorId,
      },
      include: {
        author: { include: { followedBy: true } },
      },
    });

    return this.mapToEntity(comment, undefined);
  }

  async findById(id: string, viewerId?: string): Promise<Comment | null> {
    const comment = await prismaClient.comment.findUnique({
      where: { id: parseInt(id) },
      include: {
        author: { include: { followedBy: true } },
      },
    });

    return comment ? this.mapToEntity(comment, viewerId) : null;
  }

  async findByArticleSlug(slug: string, viewerId?: string): Promise<Comment[]> {
    const comments = await prismaClient.comment.findMany({
      where: { articleSlug: slug },
      include: {
        author: { include: { followedBy: true } },
      },
    });

    return comments.map((c) => this.mapToEntity(c, viewerId));
  }

  async delete(id: string): Promise<void> {
    await prismaClient.comment.delete({ where: { id: parseInt(id) } });
  }

  private mapToEntity(prismaComment: any, viewerId?: string): Comment {
    return {
      id: prismaComment.id.toString(),
      createdAt: prismaComment.createdAt,
      updatedAt: prismaComment.updatedAt,
      body: prismaComment.body,
      author: {
        username: prismaComment.author.username,
        bio: prismaComment.author.bio,
        image: prismaComment.author.image,
        following: prismaComment.author.followedBy.some(
          (u: any) => u.username === viewerId
        ),
      },
    };
  }
}
