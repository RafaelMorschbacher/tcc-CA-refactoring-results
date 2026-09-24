import type { PrismaClient } from "@prisma/client";
import { ProfileWithFollowers, User, UserAggregate } from "../../core/entities/user";
import { UserRepository, UserUpdateData } from "../../core/ports/UserRepository";
import { toProfile, toUser, toUserAggregate } from "./prismaMappers";

const userInclude = {
  follows: true,
  followedBy: true,
  authored: true,
  favorites: true,
} as const;

/**
 * Prisma-backed implementation of {@link UserRepository}. The PrismaClient
 * instance is injected by the composition root; this adapter never constructs
 * it, so the concrete database driver stays in the frameworks layer.
 */
export default class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    username: string,
    email: string,
    passwordHash: string
  ): Promise<User> {
    const user = await this.prisma.user.create({
      data: { username, email, password: passwordHash },
    });
    return toUser(user);
  }

  async findByUsername(username: string): Promise<UserAggregate | null> {
    if (!username) return null;
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: userInclude,
    });
    return user ? toUserAggregate(user) : null;
  }

  async findByEmail(email: string): Promise<UserAggregate | null> {
    if (!email) return null;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: userInclude,
    });
    return user ? toUserAggregate(user) : null;
  }

  async update(username: string, data: UserUpdateData): Promise<User | null> {
    if (!username) return null;
    const user = await this.prisma.user.update({ where: { username }, data });
    return toUser(user);
  }

  async follow(
    currentUsername: string,
    targetUsername: string
  ): Promise<ProfileWithFollowers> {
    const followed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { connect: { username: currentUsername } } },
      include: { followedBy: { where: { username: currentUsername } } },
    });
    return toProfile(followed);
  }

  async unfollow(
    currentUsername: string,
    targetUsername: string
  ): Promise<ProfileWithFollowers> {
    const follows = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { disconnect: { username: currentUsername } } },
      include: { followedBy: { where: { username: currentUsername } } },
    });
    return toProfile(follows);
  }
}
