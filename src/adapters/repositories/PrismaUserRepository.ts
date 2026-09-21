import type { PrismaClient } from "@prisma/client";
import type { IUserRepository } from "../../core/ports/IUserRepository";
import type { User, UserWithRelations, UserProfile } from "../../core/entities/user";

export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUsername(username: string): Promise<UserWithRelations | null> {
    if (!username) return null;
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: { follows: true, followedBy: true, favorites: true },
    });
    if (!user) return null;
    return {
      username: user.username,
      email: user.email,
      password: user.password,
      bio: user.bio,
      image: user.image,
      follows: user.follows.map((u) => ({
        username: u.username,
        email: u.email,
        password: u.password,
        bio: u.bio,
        image: u.image,
      })),
      followedBy: user.followedBy.map((u) => ({
        username: u.username,
        email: u.email,
        password: u.password,
        bio: u.bio,
        image: u.image,
      })),
      favorites: user.favorites.map((a) => ({ slug: a.slug })),
    };
  }

  async findByEmail(email: string): Promise<UserWithRelations | null> {
    if (!email) return null;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { follows: true, followedBy: true, favorites: true },
    });
    if (!user) return null;
    return {
      username: user.username,
      email: user.email,
      password: user.password,
      bio: user.bio,
      image: user.image,
      follows: user.follows.map((u) => ({
        username: u.username,
        email: u.email,
        password: u.password,
        bio: u.bio,
        image: u.image,
      })),
      followedBy: user.followedBy.map((u) => ({
        username: u.username,
        email: u.email,
        password: u.password,
        bio: u.bio,
        image: u.image,
      })),
      favorites: user.favorites.map((a) => ({ slug: a.slug })),
    };
  }

  async create(username: string, email: string, password: string): Promise<User> {
    const user = await this.prisma.user.create({
      data: { username, email, password },
    });
    return {
      username: user.username,
      email: user.email,
      password: user.password,
      bio: user.bio,
      image: user.image,
    };
  }

  async update(
    username: string,
    info: Partial<Pick<User, "email" | "username" | "password" | "bio" | "image">>
  ): Promise<User | null> {
    if (!username) return null;
    const user = await this.prisma.user.update({ where: { username }, data: info });
    return {
      username: user.username,
      email: user.email,
      password: user.password,
      bio: user.bio,
      image: user.image,
    };
  }

  async follow(currentUsername: string, targetUsername: string): Promise<UserProfile> {
    const followed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { connect: { username: currentUsername } } },
      include: { followedBy: { where: { username: currentUsername } } },
    });
    return {
      username: followed.username,
      bio: followed.bio,
      image: followed.image,
      followedBy: followed.followedBy.map((u) => ({
        username: u.username,
      })),
    };
  }

  async unfollow(currentUsername: string, targetUsername: string): Promise<UserProfile> {
    const unfollowed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { disconnect: { username: currentUsername } } },
      include: { followedBy: { where: { username: currentUsername } } },
    });
    return {
      username: unfollowed.username,
      bio: unfollowed.bio,
      image: unfollowed.image,
      followedBy: unfollowed.followedBy.map((u) => ({
        username: u.username,
      })),
    };
  }
}
