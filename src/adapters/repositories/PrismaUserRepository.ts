import { PrismaClient } from "@prisma/client";
import { User } from "../../core/entities";
import { UserRepository } from "../../core/ports";

export class PrismaUserRepository implements UserRepository {
  constructor(private prisma: PrismaClient) {}

  async create(username: string, email: string, password: string): Promise<User> {
    const user = await this.prisma.user.create({
      data: { username, email, password },
    });
    return new User(user.username, user.email, user.password, user.bio, user.image);
  }

  async findByUsername(username: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: { followedBy: true },
    });
    return user
      ? new User(
          user.username,
          user.email,
          user.password,
          user.bio,
          user.image,
          [],
          user.followedBy.map((u) => u.username),
          user.followedBy
        )
      : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { email },
    });
    return user ? new User(user.username, user.email, user.password, user.bio, user.image) : null;
  }

  async update(username: string, updateData: { email?: string; password?: string; bio?: string | null; image?: string | null }): Promise<User> {
    const user = await this.prisma.user.update({
      where: { username },
      data: updateData,
    });
    return new User(user.username, user.email, user.password, user.bio, user.image);
  }

  async follow(followerUsername: string, followedUsername: string): Promise<void> {
    await this.prisma.user.update({
      where: { username: followerUsername },
      data: {
        follows: { connect: { username: followedUsername } },
      },
    });
  }

  async unfollow(followerUsername: string, followedUsername: string): Promise<void> {
    await this.prisma.user.update({
      where: { username: followerUsername },
      data: {
        follows: { disconnect: { username: followedUsername } },
      },
    });
  }
}
