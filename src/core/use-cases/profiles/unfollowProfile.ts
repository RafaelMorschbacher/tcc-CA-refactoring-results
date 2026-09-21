import type { IUserRepository } from "../../ports/IUserRepository";
import type { UserProfile } from "../../entities/user";

export function createUnfollowProfileUseCase(userRepo: IUserRepository) {
  return async (
    currentUsername: string,
    targetUsername: string
  ): Promise<
    | { status: "not_found" }
    | { status: "ok"; profile: UserProfile }
  > => {
    const currentUser = await userRepo.findByUsername(currentUsername);
    if (!currentUser) return { status: "not_found" };
    const profile = await userRepo.unfollow(currentUsername, targetUsername);
    return { status: "ok", profile };
  };
}
