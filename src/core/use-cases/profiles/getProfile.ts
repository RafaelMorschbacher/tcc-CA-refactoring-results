import type { IUserRepository } from "../../ports/userRepository";
import type { UserWithRelations } from "../../entities/user";

export class GetProfileUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(
    username: string,
    currentUsername?: string
  ): Promise<{ profile: UserWithRelations; currentUser: UserWithRelations | null } | null> {
    const profile = await this.userRepo.findByUsername(username);
    if (!profile) return null;
    const currentUser = currentUsername
      ? await this.userRepo.findByUsername(currentUsername)
      : null;
    return { profile, currentUser };
  }
}
