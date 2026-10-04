import { UserRepository } from '../ports/UserRepository';

export class GetProfileUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(username: string, currentUsername?: string): Promise<any> {
    const user = await this.userRepository.findByUsername(username);
    if (!user) {
      throw new Error('Profile not found');
    }

    const isFollowing = currentUsername
      ? await this.userRepository.isFollowing(currentUsername, username)
      : false;

    return { ...user, following: isFollowing };
  }
}
