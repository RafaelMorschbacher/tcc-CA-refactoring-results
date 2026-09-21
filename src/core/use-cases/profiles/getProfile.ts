import type { IUserRepository } from "../../ports/IUserRepository";
import type { UserProfile, UserWithRelations } from "../../entities/user";

export function createGetProfileUseCase(userRepo: IUserRepository) {
  return async (
    username: string,
    currentUsername?: string
  ): Promise<
    | { status: "not_found" }
    | { status: "ok"; profile: UserProfile; currentUser: UserWithRelations | null }
  > => {
    const profile = await userRepo.findByUsername(username);
    if (!profile) return { status: "not_found" };
    const currentUser = currentUsername
      ? await userRepo.findByUsername(currentUsername)
      : null;
    return { status: "ok", profile, currentUser };
  };
}
