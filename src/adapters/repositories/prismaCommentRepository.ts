import type {
  PrismaClient,
  Comment as PrismaComment,
  User as PrismaUser,
} from "@prisma/client";
import type { ICommentRepository } from "../../core/ports/commentRepository";
import type { CommentFull, CommentAuthor } from "../../core/entities/comment";

type PrismaCommentFull = PrismaComment & {
  author: PrismaUser & { followedBy: { username: string }[] };
};

function toCommentFull(p: PrismaCommentFull): CommentFull {
  const author: CommentAuthor = {
    username: p.author.username,
    email: p.author.email,
    bio: p.author.bio,
    image: p.author.image,
    followedBy: p.author.followedBy.map((u) => ({ username: u.username })),
  };
  return {
    id: p.id,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    body: p.body,
    articleSlug: p.articleSlug,
    authorUsername: p.authorUsername,
    author,
  };
}

export class PrismaCommentRepository implements ICommentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    articleSlug: string,
    body: string,
    authorUsername: string
  ): Promise<CommentFull> {
    const comment = await this.prisma.comment.create({
      data: { body, authorUsername, articleSlug },
      include: {
        author: { include: { followedBy: true } },
      },
    });
    return toCommentFull(comment as unknown as PrismaCommentFull);
  }

  async findByArticle(
    articleSlug: string,
    currentUsername?: string
  ): Promise<CommentFull[]> {
    const comments = await this.prisma.comment.findMany({
      where: { articleSlug },
      include: {
        author: {
          include: {
            followedBy: currentUsername
              ? { where: { username: currentUsername } }
              : true,
          },
        },
      },
    });
    return comments.map((c) => toCommentFull(c as unknown as PrismaCommentFull));
  }

  async delete(id: number, authorUsername: string): Promise<CommentFull> {
    await this.prisma.comment.findFirstOrThrow({
      where: { id, authorUsername },
    });

    const deleted = await this.prisma.comment.delete({
      where: { id },
      include: {
        author: {
          include: {
            followedBy: { where: { username: authorUsername } },
          },
        },
      },
    });
    return toCommentFull(deleted as unknown as PrismaCommentFull);
  }
}
