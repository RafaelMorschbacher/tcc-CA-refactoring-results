import type { IUserRepository } from "../../ports/IUserRepository";
import type { IPasswordHasher } from "../../ports/IPasswordHasher";
import type { ITokenService } from "../../ports/ITokenService";
import type { User } from "../../entities/user";

export interface UpdateUserInput {
  email?: string;
  username?: string;
  password?: string;
  bio?: string;
  image?: string;
}

export function createUpdateUserUseCase(
  userRepo: IUserRepository,
  passwordHasher: IPasswordHasher,
  tokenService: ITokenService
) {
  return async (
    currentUsername: string,
    info: UpdateUserInput
  ): Promise<
    | { status: "not_found" }
    | { status: "ok"; user: User; token: string }
  > => {
    const updateData =
      typeof info.password === "string"
        ? { ...info, password: passwordHasher.hash(info.password) }
        : info;
    const user = await userRepo.update(currentUsername, updateData);
    if (!user) return { status: "not_found" };
    const token = tokenService.generate(user);
    return { status: "ok", user, token };
  };
}
