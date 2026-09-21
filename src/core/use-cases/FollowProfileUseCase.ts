import { UserRepository } from "../ports";

export class FollowProfileUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(followerUsername: string, followedUsername: string): Promise<void> {
    await this.userRepository.follow(followerUsername, followedUsername);
  }
}
