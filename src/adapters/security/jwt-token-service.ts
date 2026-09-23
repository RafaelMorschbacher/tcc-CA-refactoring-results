import jwt from "jsonwebtoken";
import { TokenService } from "../../core/ports/token-service";

/**
 * {@link TokenService} implementation backed by JSON Web Tokens. The signing
 * secret is injected so the adapter carries no dependency on the environment.
 */
export class JwtTokenService implements TokenService {
  constructor(private readonly secret: string) {}

  createToken(user: { username: string; email: string }): string {
    const payload = JSON.stringify({
      user: { username: user.username, email: user.email },
    });
    return jwt.sign(payload, this.secret);
  }
}
