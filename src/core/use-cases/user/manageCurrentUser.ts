import { NotFoundError } from "../../entities/errors";
import { TokenService } from "../../ports/token-service";
import { UserRepository, UserUpdateFields } from "../../ports/user-repository";
import { PasswordHasher } from "../../ports/password-hasher";
import { AuthenticatedUser } from "../users/authenticate";

/** Retrieves the currently authenticated user and refreshes its token. */
export class GetCurrentUser {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService
  ) {}

  async execute(username?: string): Promise<AuthenticatedUser> {
    const user = await this.users.getByUsername(username ?? "");
    if (!user) throw new NotFoundError("user not found");
    return { user, token: this.tokens.createToken(user) };
  }
}

/** Updates the authenticated user's profile, hashing the password if given. */
export class UpdateUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(
    username: string | undefined,
    info: UserUpdateFields
  ): Promise<AuthenticatedUser> {
    const updateInfo: UserUpdateFields =
      typeof info.password === "string"
        ? { ...info, password: this.hasher.hash(info.password) }
        : info;
    const user = await this.users.update(username ?? "", updateInfo);
    if (!user) throw new NotFoundError("user not found");
    return { user, token: this.tokens.createToken(user) };
  }
}
