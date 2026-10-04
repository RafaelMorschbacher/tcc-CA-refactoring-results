import { PrismaClient } from '@prisma/client';
import { CommentRepository } from '../../core/ports/CommentRepository';
import { Comment } from '../../core/entities/Comment';

export class PrismaCommentRepository implements CommentRepository {
  constructor(private prisma: PrismaClient) {}

  async create(comment: Comment): Promise<any> {
    return this.prisma.comment.create({
      data: {
        body: comment.body,
        authorUsername: comment.authorUsername,
        articleSlug: comment.articleSlug,
      },
      include: {
        author: { include: { followedBy: true } },
      },
    });
  }

  async findByArticleSlug(slug: string): Promise<any[]> {
    return this.prisma.comment.findMany({
      where: { articleSlug: slug },
      include: {
        author: { include: { followedBy: true } },
      },
    });
  }

  async findById(id: number): Promise<any | null> {
    return this.prisma.comment.findUnique({
      where: { id },
      include: {
        author: { include: { followedBy: true } },
      },
    });
  }

  async delete(id: number): Promise<void> {
    await this.prisma.comment.delete({ where: { id } });
  }
}

