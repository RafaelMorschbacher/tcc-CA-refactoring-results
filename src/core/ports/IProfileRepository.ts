export interface IProfileRepository {
  getProfile(username: string, viewerId?: string): Promise<{
    username: string;
    bio: string | null;
    image: string | null;
    following: boolean;
  } | null>;
  follow(username: string, followerId: string): Promise<void>;
  unfollow(username: string, followerId: string): Promise<void>;
}
