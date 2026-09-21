import jwt from "jsonwebtoken";
import type { ITokenService } from "../../core/ports/tokenService";
import type { User } from "../../core/entities/user";

export class JwtTokenService implements ITokenService {
  private readonly secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  generate(user: User): string {
    const tokenObject = { user: { username: user.username, email: user.email } };
    return jwt.sign(JSON.stringify(tokenObject), this.secret);
  }
}
