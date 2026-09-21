import { User, UserWithRelations } from "../entities/user";

export interface UpdateUserInput {
  email?: string;
  username?: string;
  password?: string;
  image?: string;
  bio?: string;
}

export interface IUserRepository {
  findByUsername(username: string): Promise<UserWithRelations | null>;
  findByEmail(email: string): Promise<UserWithRelations | null>;
  create(username: string, email: string, password: string): Promise<User>;
  update(username: string, info: UpdateUserInput): Promise<User | null>;
  follow(currentUsername: string, targetUsername: string): Promise<UserWithRelations>;
  unfollow(currentUsername: string, targetUsername: string): Promise<UserWithRelations>;
}
