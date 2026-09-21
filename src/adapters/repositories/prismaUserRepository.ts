import type { PrismaClient, User as PrismaUser } from "@prisma/client";
import type { IUserRepository } from "../../core/ports/userRepository";
import type { User, UserWithRelations } from "../../core/entities/user";

type PrismaUserFull = PrismaUser & {
  follows: PrismaUser[];
  followedBy: PrismaUser[];
  favorites: { slug: string }[];
};

function toUser(p: PrismaUser): User {
  return {
    username: p.username,
    email: p.email,
    password: p.password,
    bio: p.bio,
    image: p.image,
  };
}

function toUserWithRelations(p: PrismaUserFull): UserWithRelations {
  return {
    username: p.username,
    email: p.email,
    password: p.password,
    bio: p.bio,
    image: p.image,
    follows: p.follows.map(toUser),
    followedBy: p.followedBy.map(toUser),
    favorites: p.favorites.map((f) => ({ slug: f.slug })),
  };
}

const userInclude = {
  follows: true,
  followedBy: true,
  authored: false,
  favorites: { select: { slug: true } },
} as const;

export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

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

  async findByUsername(username: string): Promise<UserWithRelations | null> {
    if (!username) return null;
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: userInclude,
    });
    if (!user) return null;
    return toUserWithRelations(user as unknown as PrismaUserFull);
  }

  async findByEmail(email: string): Promise<UserWithRelations | null> {
    if (!email) return null;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: userInclude,
    });
    if (!user) return null;
    return toUserWithRelations(user as unknown as PrismaUserFull);
  }

  async update(
    username: string,
    fields: {
      email?: string;
      username?: string;
      password?: string;
      bio?: string;
      image?: string;
    }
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
  ): Promise<UserWithRelations> {
    const followed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { connect: { username: currentUsername } } },
      include: {
        follows: true,
        followedBy: { where: { username: currentUsername } },
        favorites: { select: { slug: true } },
      },
    });
    return toUserWithRelations(followed as unknown as PrismaUserFull);
  }

  async unfollow(
    currentUsername: string,
    targetUsername: string
  ): Promise<UserWithRelations> {
    const unfollowed = await this.prisma.user.update({
      where: { username: targetUsername },
      data: { followedBy: { disconnect: { username: currentUsername } } },
      include: {
        follows: true,
        followedBy: { where: { username: currentUsername } },
        favorites: { select: { slug: true } },
      },
    });
    return toUserWithRelations(unfollowed as unknown as PrismaUserFull);
  }
}
