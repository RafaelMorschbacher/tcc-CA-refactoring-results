import type { IUserRepository } from "../../ports/userRepository";
import type { IPasswordService } from "../../ports/passwordService";
import type { ITokenService } from "../../ports/tokenService";
import type { UserWithRelations } from "../../entities/user";

export interface LoginUserResult {
  user: UserWithRelations;
  token: string;
}

export class LoginUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordService: IPasswordService,
    private readonly tokenService: ITokenService
  ) {}

  async execute(
    email: string,
    password: string
  ): Promise<LoginUserResult | "not_found" | "wrong_password"> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) return "not_found";
    if (!this.passwordService.compare(password, user.password))
      return "wrong_password";
    const token = this.tokenService.generate(user);
    return { user, token };
  }
}
