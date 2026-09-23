import type { PrismaClient } from "@prisma/client";
import { Profile, User } from "../../../core/entities/user";
import {
  UserRepository,
  UserUpdateFields,
} from "../../../core/ports/user-repository";
import { toProfile, toUser } from "./mappers";

/**
 * Prisma-backed implementation of the {@link UserRepository} port. The Prisma
 * client is injected, so this adapter never imports a concrete connection from
 * the frameworks layer.
 */
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getByUsername(username?: string): Promise<User | null> {
    if (!username) return null;
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: {
        follows: true,
        followedBy: true,
        authored: true,
        favorites: true,
      },
    });
    return user ? toUser(user) : null;
  }

  async getByEmail(email: string): Promise<User | null> {
    if (!email) return null;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        follows: true,
        followedBy: true,
        authored: true,
        favorites: true,
      },
    });
    return user ? toUser(user) : null;
  }

  async create(
    username: string,
    email: string,
    hashedPassword: string
  ): Promise<User> {
    const user = await this.prisma.user.create({
      data: { username, email, password: hashedPassword },
    });
    return toUser(user);
  }

  async update(
    username: string,
    fields: UserUpdateFields
  ): Promise<User | null> {
    if (!username) return null;
    const user = await this.prisma.user.update({
      where: { username },
      data: fields,
    });
    return toUser(user);
  }

  async follow(
    currentUsername: string,
    targetUsername: string
  ): Promise<Profile> {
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
  ): Promise<Profile> {
    const unfollowed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { disconnect: { username: currentUsername } } },
      include: { followedBy: { where: { username: currentUsername } } },
    });
    return toProfile(unfollowed);
  }
}
