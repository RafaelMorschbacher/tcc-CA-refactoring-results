import jwt from "jsonwebtoken";
import { TokenService } from "../../core/ports/token-service";
import { User } from "../../core/entities/user";

/**
 * JWT-backed implementation of the {@link TokenService} port. The signing
 * secret is injected from the composition root, keeping configuration out of
 * the adapter and the core.
 */
export class JwtTokenService implements TokenService {
  constructor(private readonly secret: string) {}

  createToken(user: Pick<User, "username" | "email">): string {
    const tokenObject = {
      user: { username: user.username, email: user.email },
    };
    return jwt.sign(JSON.stringify(tokenObject), this.secret);
  }
}
