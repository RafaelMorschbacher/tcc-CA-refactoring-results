import { NotFoundError } from "../../entities/errors";
import { User } from "../../entities/user";
import { PasswordHasher } from "../../ports/PasswordHasher";
import { TokenService } from "../../ports/TokenService";
import { UserRepository, UserUpdateData } from "../../ports/UserRepository";

export interface AuthenticatedUserOutput {
  user: User;
  token: string;
}

/** Updates the authenticated user, hashing a new password when provided. */
export default class UpdateUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(
    username: string | undefined,
    info: UserUpdateData
  ): Promise<AuthenticatedUserOutput> {
    const updateInfo =
      typeof info.password === "string"
        ? { ...info, password: this.hasher.hash(info.password) }
        : info;

    const user = await this.users.update(username ?? "", updateInfo);
    if (!user) throw new NotFoundError("user not found");

    const token = this.tokens.createToken(user);
    return { user, token };
  }
}
