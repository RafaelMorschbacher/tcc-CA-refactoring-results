import { User } from '../entities/User';

export interface UserRepository {
  findByUsername(username: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(user: User): Promise<User>;
  update(username: string, updates: Partial<User>): Promise<User>;
  follow(followerUsername: string, followeeUsername: string): Promise<void>;
  unfollow(followerUsername: string, followeeUsername: string): Promise<void>;
  isFollowing(followerUsername: string, followeeUsername: string): Promise<boolean>;
}
