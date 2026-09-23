import { User } from "../../entities/user";
import { NotFoundError } from "../../errors";
import { TokenService } from "../../ports/token-service";
import { UserRepository } from "../../ports/user-repository";

/**
 * Retrieves the currently authenticated user and refreshes its token.
 */
export class GetCurrentUser {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService
  ) {}

  async execute(username?: string): Promise<{ user: User; token: string }> {
    const user = await this.users.getByUsername(username);
    if (!user) throw new NotFoundError();

    const token = this.tokens.createToken(user);
    return { user, token };
  }
}
