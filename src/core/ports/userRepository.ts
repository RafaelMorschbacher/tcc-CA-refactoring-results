import type { User, UserWithRelations } from "../entities/user";

export interface IUserRepository {
  create(username: string, email: string, hashedPassword: string): Promise<User>;
  findByUsername(username: string): Promise<UserWithRelations | null>;
  findByEmail(email: string): Promise<UserWithRelations | null>;
  update(
    username: string,
    fields: {
      email?: string;
      username?: string;
      password?: string;
      bio?: string;
      image?: string;
    }
  ): Promise<User | null>;
  follow(currentUsername: string, targetUsername: string): Promise<UserWithRelations>;
  unfollow(currentUsername: string, targetUsername: string): Promise<UserWithRelations>;
}
