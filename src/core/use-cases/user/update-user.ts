import { User } from "../../entities/user";
import { NotFoundError } from "../../errors";
import { PasswordHasher } from "../../ports/password-hasher";
import { TokenService } from "../../ports/token-service";
import {
  UserRepository,
  UserUpdateFields,
} from "../../ports/user-repository";

/**
 * Updates the authenticated user. When a new password is supplied it is hashed
 * before persistence. A fresh token is issued to reflect any identity change.
 */
export class UpdateUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async execute(
    username: string | undefined,
    info: UserUpdateFields
  ): Promise<{ user: User; token: string }> {
    const fields: UserUpdateFields =
      typeof info.password === "string"
        ? { ...info, password: this.hasher.hash(info.password) }
        : info;

    const user = await this.users.update(username ?? "", fields);
    if (!user) throw new NotFoundError();

    const token = this.tokens.createToken(user);
    return { user, token };
  }
}
