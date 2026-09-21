import type { IUserRepository } from "../../ports/IUserRepository";
import type { ITokenService } from "../../ports/ITokenService";

export function createGetCurrentUserUseCase(
  userRepo: IUserRepository,
  tokenService: ITokenService
) {
  return async (
    username: string
  ): Promise<
    | { status: "not_found" }
    | { status: "ok"; user: NonNullable<Awaited<ReturnType<typeof userRepo.findByUsername>>>; token: string }
  > => {
    const user = await userRepo.findByUsername(username);
    if (!user) return { status: "not_found" };
    const token = tokenService.generate(user);
    return { status: "ok", user, token };
  };
}
