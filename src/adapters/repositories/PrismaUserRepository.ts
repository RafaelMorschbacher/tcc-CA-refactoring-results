import { User } from "../../core/entities/User";
import { IUserRepository } from "../../core/ports/IUserRepository";
import prismaClient from "../../frameworks/database/prismaClient";

export class PrismaUserRepository implements IUserRepository {
  async create(
    username: string,
    email: string,
    password: string
  ): Promise<User> {
    const user = await prismaClient.user.create({
      data: { username, email, password },
    });
    return this.mapToEntity(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await prismaClient.user.findUnique({
      where: { email },
    });
    return user ? this.mapToEntity(user) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const user = await prismaClient.user.findUnique({
      where: { username },
    });
    return user ? this.mapToEntity(user) : null;
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    const user = await prismaClient.user.update({
      where: { username: id },
      data,
    });
    return this.mapToEntity(user);
  }

  private mapToEntity(prismaUser: any): User {
    return {
      id: prismaUser.id,
      email: prismaUser.email,
      username: prismaUser.username,
      password: prismaUser.password,
      bio: prismaUser.bio,
      image: prismaUser.image,
      createdAt: prismaUser.createdAt,
      updatedAt: prismaUser.updatedAt,
    };
  }
}
