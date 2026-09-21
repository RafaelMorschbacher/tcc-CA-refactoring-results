import { PrismaClient } from "@prisma/client";
import { User, UserWithRelations } from "../../core/entities/user";
import { IUserRepository, UpdateUserInput } from "../../core/ports/IUserRepository";

const userInclude = {
  follows: true,
  followedBy: true,
  authored: true,
  favorites: true,
} as const;

export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUsername(username: string): Promise<UserWithRelations | null> {
    if (!username) return null;
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: userInclude,
    });
    if (!user) return null;
    return { ...user, favorites: user.favorites.map((f) => ({ slug: f.slug })) };
  }

  async findByEmail(email: string): Promise<UserWithRelations | null> {
    if (!email) return null;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: userInclude,
    });
    if (!user) return null;
    return { ...user, favorites: user.favorites.map((f) => ({ slug: f.slug })) };
  }

  async create(username: string, email: string, password: string): Promise<User> {
    return this.prisma.user.create({ data: { username, email, password } });
  }

  async update(username: string, info: UpdateUserInput): Promise<User | null> {
    if (!username) return null;
    return this.prisma.user.update({ where: { username }, data: info });
  }

  async follow(currentUsername: string, targetUsername: string): Promise<UserWithRelations> {
    const followed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { connect: { username: currentUsername } } },
      include: {
        follows: true,
        followedBy: { where: { username: currentUsername } },
        authored: true,
        favorites: true,
      },
    });
    return { ...followed, favorites: followed.favorites.map((f) => ({ slug: f.slug })) };
  }

  async unfollow(currentUsername: string, targetUsername: string): Promise<UserWithRelations> {
    const unfollowed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { disconnect: { username: currentUsername } } },
      include: {
        follows: true,
        followedBy: { where: { username: currentUsername } },
        authored: true,
        favorites: true,
      },
    });
    return { ...unfollowed, favorites: unfollowed.favorites.map((f) => ({ slug: f.slug })) };
  }
}
