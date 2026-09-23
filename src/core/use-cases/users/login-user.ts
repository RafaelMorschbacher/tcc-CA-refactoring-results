import { User } from "../../entities/user";
import { ForbiddenError, NotFoundError } from "../../errors";
import { PasswordHasher } from "../../ports/password-hasher";
import { TokenService } from "../../ports/token-service";
import { UserRepository } from "../../ports/user-repository";

export interface LoginUserInput {
  email: string;
  password: string;
}

/**
 * Authenticates a user by email and password and issues a token.
 */
export class LoginUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(
    input: LoginUserInput
  ): Promise<{ user: User; token: string }> {
    const user = await this.users.getByEmail(input.email);
    if (!user) throw new NotFoundError();

    if (!this.hasher.compare(input.password, user.password))
      throw new ForbiddenError();

    const token = this.tokens.createToken(user);
    return { user, token };
  }
}
