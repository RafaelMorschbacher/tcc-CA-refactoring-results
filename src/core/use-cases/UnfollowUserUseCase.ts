import { UserRepository } from '../ports/UserRepository';

export class UnfollowUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(followerUsername: string, followeeUsername: string): Promise<any> {
    const followee = await this.userRepository.findByUsername(followeeUsername);
    if (!followee) {
      throw new Error('User not found');
    }

    await this.userRepository.unfollow(followerUsername, followeeUsername);
    return { ...followee, following: false };
  }
}
