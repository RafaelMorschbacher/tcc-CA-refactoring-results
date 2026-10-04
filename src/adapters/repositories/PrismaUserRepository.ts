import { PrismaClient } from '@prisma/client';
import { UserRepository } from '../../core/ports/UserRepository';
import { User } from '../../core/entities/User';

export class PrismaUserRepository implements UserRepository {
  constructor(private prisma: PrismaClient) {}

  async findByUsername(username: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { username } });
    if (!user) return null;
    return new User(user.username, user.email, user.password, user.bio || undefined, user.image || undefined);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return null;
    return new User(user.username, user.email, user.password, user.bio || undefined, user.image || undefined);
  }

  async create(user: User): Promise<any> {
    return this.prisma.user.create({
      data: {
        username: user.username,
        email: user.email,
        password: user.hashedPassword,
        bio: user.bio,
        image: user.image,
      },
    });
  }

  async update(username: string, updates: Partial<User>): Promise<any> {
    return this.prisma.user.update({
      where: { username },
      data: {
        email: updates.email,
        bio: updates.bio,
        image: updates.image,
      },
    });
  }

  async follow(followerUsername: string, followeeUsername: string): Promise<void> {
    await this.prisma.user.update({
      where: { username: followerUsername },
      data: {
        follows: { connect: { username: followeeUsername } },
      },
    });
  }

  async unfollow(followerUsername: string, followeeUsername: string): Promise<void> {
    await this.prisma.user.update({
      where: { username: followerUsername },
      data: {
        follows: { disconnect: { username: followeeUsername } },
      },
    });
  }

  async isFollowing(followerUsername: string, followeeUsername: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { username: followerUsername },
      select: {
        follows: {
          where: { username: followeeUsername },
        },
      },
    });
    return user?.follows.length ? true : false;
  }
}
