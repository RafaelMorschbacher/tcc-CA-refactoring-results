import { IProfileRepository } from "../../core/ports/IProfileRepository";
import prismaClient from "../../frameworks/database/prismaClient";

export class PrismaProfileRepository implements IProfileRepository {
  async getProfile(
    username: string,
    viewerId?: string
  ): Promise<{
    username: string;
    bio: string | null;
    image: string | null;
    following: boolean;
  } | null> {
    const user = await prismaClient.user.findUnique({
      where: { username },
      include: { followedBy: true },
    });

    if (!user) return null;

    return {
      username: user.username,
      bio: user.bio,
      image: user.image,
      following: user.followedBy.some((u: any) => u.username === viewerId),
    };
  }

  async follow(username: string, followerId: string): Promise<void> {
    await prismaClient.user.update({
      where: { username },
      data: { followedBy: { connect: { username: followerId } } },
    });
  }

  async unfollow(username: string, followerId: string): Promise<void> {
    await prismaClient.user.update({
      where: { username },
      data: { followedBy: { disconnect: { username: followerId } } },
    });
  }
}
