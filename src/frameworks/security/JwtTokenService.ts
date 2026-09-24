import jwt from "jsonwebtoken";
import { TokenService, TokenUser } from "../../core/ports/TokenService";

/** jsonwebtoken-backed implementation of the {@link TokenService} port. */
export default class JwtTokenService implements TokenService {
  constructor(private readonly secret: string) {}

  createToken(user: TokenUser): string {
    const tokenObject = { user: { username: user.username, email: user.email } };
    const userJSON = JSON.stringify(tokenObject);
    return jwt.sign(userJSON, this.secret);
  }
}
