import { NotFoundError } from "../../entities/errors";
import { User } from "../../entities/user";
import { TokenService } from "../../ports/TokenService";
import { UserRepository } from "../../ports/UserRepository";

export interface AuthenticatedUserOutput {
  user: User;
  token: string;
}

/** Retrieves the currently authenticated user and refreshes its auth token. */
export default class GetCurrentUser {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService
  ) {}

  async execute(username: string | undefined): Promise<AuthenticatedUserOutput> {
    const user = await this.users.findByUsername(username ?? "");
    if (!user) throw new NotFoundError("user not found");

    const token = this.tokens.createToken(user);
    return { user, token };
  }
}
