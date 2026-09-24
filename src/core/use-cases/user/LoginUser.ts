import { NotFoundError, ForbiddenError } from "../../entities/errors";
import { User } from "../../entities/user";
import { PasswordHasher } from "../../ports/PasswordHasher";
import { TokenService } from "../../ports/TokenService";
import { UserRepository } from "../../ports/UserRepository";

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface AuthenticatedUserOutput {
  user: User;
  token: string;
}

/** Authenticates a user by email/password and issues an auth token. */
export default class LoginUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(input: LoginUserInput): Promise<AuthenticatedUserOutput> {
    const user = await this.users.findByEmail(input.email);
    if (!user) throw new NotFoundError("user not found");

    if (!this.hasher.compare(input.password, user.password))
      throw new ForbiddenError("invalid credentials");

    const token = this.tokens.createToken(user);
    return { user, token };
  }
}
