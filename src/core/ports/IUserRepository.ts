import type { User, UserWithRelations, UserProfile } from "../entities/user";

export interface IUserRepository {
  findByUsername(username: string): Promise<UserWithRelations | null>;
  findByEmail(email: string): Promise<UserWithRelations | null>;
  create(username: string, email: string, password: string): Promise<User>;
  update(
    username: string,
    info: Partial<Pick<User, "email" | "username" | "password" | "bio" | "image">>
  ): Promise<User | null>;
  follow(currentUsername: string, targetUsername: string): Promise<UserProfile>;
  unfollow(currentUsername: string, targetUsername: string): Promise<UserProfile>;
}
