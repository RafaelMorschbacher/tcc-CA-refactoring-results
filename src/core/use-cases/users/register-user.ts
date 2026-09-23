import { User } from "../../entities/user";
import { PasswordHasher } from "../../ports/password-hasher";
import { TokenService } from "../../ports/token-service";
import { UserRepository } from "../../ports/user-repository";

export interface RegisterUserInput {
  username: string;
  email: string;
  password: string;
}

/**
 * Registers a new user: hashes the password, persists the user and issues an
 * authentication token.
 */
export class RegisterUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(
    input: RegisterUserInput
  ): Promise<{ user: User; token: string }> {
    const hashed = this.hasher.hash(input.password);
    const user = await this.users.create(input.username, input.email, hashed);
    const token = this.tokens.createToken(user);
    return { user, token };
  }
}
