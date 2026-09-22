import { PrismaClient } from "@prisma/client";
import { User } from "../../core/entities/user";
import {
  UserRepository,
  UserUpdateFields,
} from "../../core/ports/user-repository";
import { toUser } from "./prismaMappers";

const FULL_INCLUDE = {
  follows: true,
  followedBy: true,
  authored: true,
  favorites: true,
} as const;

/** Prisma-backed implementation of the {@link UserRepository} port. */
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getByUsername(username: string): Promise<User | null> {
    if (!username) return null;
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: FULL_INCLUDE,
    });
    return user ? toUser(user) : null;
  }

  async getByEmail(email: string): Promise<User | null> {
    if (!email) return null;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: FULL_INCLUDE,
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
  ): Promise<User> {
    const followed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { connect: { username: currentUsername } } },
      include: { followedBy: { where: { username: currentUsername } } },
    });
    return toUser(followed);
  }

  async unfollow(
    currentUsername: string,
    targetUsername: string
  ): Promise<User> {
    const follows = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { disconnect: { username: currentUsername } } },
      include: { followedBy: { where: { username: currentUsername } } },
    });
    return toUser(follows);
  }
}
