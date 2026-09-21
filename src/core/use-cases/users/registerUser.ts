import type { IUserRepository } from "../../ports/userRepository";
import type { IPasswordService } from "../../ports/passwordService";
import type { ITokenService } from "../../ports/tokenService";
import type { User } from "../../entities/user";

export interface RegisterUserResult {
  user: User;
  token: string;
}

export class RegisterUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordService: IPasswordService,
    private readonly tokenService: ITokenService
  ) {}

  async execute(
    username: string,
    email: string,
    password: string
  ): Promise<RegisterUserResult> {
    const hashed = this.passwordService.hash(password);
    const user = await this.userRepo.create(username, email, hashed);
    const token = this.tokenService.generate(user);
    return { user, token };
  }
}
