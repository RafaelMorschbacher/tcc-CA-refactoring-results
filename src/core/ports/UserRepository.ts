import { User } from "../entities";

export interface UserRepository {
  create(username: string, email: string, password: string): Promise<User>;
  findByUsername(username: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(username: string, updateData: { email?: string; password?: string; bio?: string | null; image?: string | null }): Promise<User>;
  follow(followerUsername: string, followedUsername: string): Promise<void>;
  unfollow(followerUsername: string, followedUsername: string): Promise<void>;
}
