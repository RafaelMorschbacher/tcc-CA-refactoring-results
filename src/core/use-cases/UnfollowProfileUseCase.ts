import { UserRepository } from "../ports";

export class UnfollowProfileUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(followerUsername: string, followedUsername: string): Promise<void> {
    await this.userRepository.unfollow(followerUsername, followedUsername);
  }
}
