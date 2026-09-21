import type { IUserRepository } from "../../ports/IUserRepository";
import type { IPasswordHasher } from "../../ports/IPasswordHasher";
import type { ITokenService } from "../../ports/ITokenService";

export function createLoginUserUseCase(
  userRepo: IUserRepository,
  passwordHasher: IPasswordHasher,
  tokenService: ITokenService
) {
  return async (
    email: string,
    password: string
  ): Promise<
    | { status: "not_found" }
    | { status: "wrong_password" }
    | { status: "ok"; user: Awaited<ReturnType<typeof userRepo.findByEmail>> & object; token: string }
  > => {
    const user = await userRepo.findByEmail(email);
    if (!user) return { status: "not_found" };
    if (!passwordHasher.compare(password, user.password)) return { status: "wrong_password" };
    const token = tokenService.generate(user);
    return { status: "ok", user, token };
  };
}
