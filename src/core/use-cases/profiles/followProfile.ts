import type { IUserRepository } from "../../ports/userRepository";
import type { UserWithRelations } from "../../entities/user";

export class FollowProfileUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(
    currentUsername: string,
    targetUsername: string
  ): Promise<{ profile: UserWithRelations; currentUser: UserWithRelations } | null> {
    const currentUser = await this.userRepo.findByUsername(currentUsername);
    if (!currentUser) return null;
    const profile = await this.userRepo.follow(currentUsername, targetUsername);
    return { profile, currentUser };
  }
}
