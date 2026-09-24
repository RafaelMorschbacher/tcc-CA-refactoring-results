import { User } from "../../entities/user";
import { PasswordHasher } from "../../ports/PasswordHasher";
import { TokenService } from "../../ports/TokenService";
import { UserRepository } from "../../ports/UserRepository";

export interface RegisterUserInput {
  username: string;
  email: string;
  password: string;
}

export interface AuthenticatedUserOutput {
  user: User;
  token: string;
}

/** Registers a new user, hashing the password and issuing an auth token. */
export default class RegisterUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(input: RegisterUserInput): Promise<AuthenticatedUserOutput> {
    const passwordHash = this.hasher.hash(input.password);
    const user = await this.users.create(
      input.username,
      input.email,
      passwordHash
    );
    const token = this.tokens.createToken(user);
    return { user, token };
  }
}
