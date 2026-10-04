import { UserRepository } from '../ports/UserRepository';

export class FollowUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(followerUsername: string, followeeUsername: string): Promise<any> {
    if (followerUsername === followeeUsername) {
      throw new Error('Cannot follow yourself');
    }

    const followee = await this.userRepository.findByUsername(followeeUsername);
    if (!followee) {
      throw new Error('User not found');
    }

    await this.userRepository.follow(followerUsername, followeeUsername);
    return { ...followee, following: true };
  }
}
