import type { IUserRepository } from "../../ports/IUserRepository";
import type { IPasswordHasher } from "../../ports/IPasswordHasher";
import type { ITokenService } from "../../ports/ITokenService";
import type { User } from "../../entities/user";

export function createRegisterUserUseCase(
  userRepo: IUserRepository,
  passwordHasher: IPasswordHasher,
  tokenService: ITokenService
) {
  return async (
    username: string,
    email: string,
    password: string
  ): Promise<{ user: User; token: string }> => {
    const hashed = passwordHasher.hash(password);
    const user = await userRepo.create(username, email, hashed);
    const token = tokenService.generate(user);
    return { user, token };
  };
}
