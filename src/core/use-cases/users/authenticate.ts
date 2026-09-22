import { User } from "../../entities/user";
import { ForbiddenError, NotFoundError } from "../../entities/errors";
import { PasswordHasher } from "../../ports/password-hasher";
import { TokenService } from "../../ports/token-service";
import { UserRepository } from "../../ports/user-repository";

export interface AuthenticatedUser {
  user: User;
  token: string;
}

/** Registers a new user and issues an authentication token. */
export class RegisterUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(input: {
    username: string;
    email: string;
    password: string;
  }): Promise<AuthenticatedUser> {
    const hashed = this.hasher.hash(input.password);
    const user = await this.users.create(input.username, input.email, hashed);
    return { user, token: this.tokens.createToken(user) };
  }
}

/** Authenticates a user by email/password and issues a token. */
export class LoginUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(input: {
    email: string;
    password: string;
  }): Promise<AuthenticatedUser> {
    const user = await this.users.getByEmail(input.email);
    if (!user) throw new NotFoundError("user not found");
    if (!this.hasher.compare(input.password, user.password))
      throw new ForbiddenError("invalid credentials");
    return { user, token: this.tokens.createToken(user) };
  }
}
