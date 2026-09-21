import jwt from "jsonwebtoken";
import type { ITokenService } from "../../core/ports/ITokenService";
import type { User } from "../../core/entities/user";

export class JwtTokenService implements ITokenService {
  constructor(private readonly secret: string) {}

  generate(user: User): string {
    const payload = { user: { username: user.username, email: user.email } };
    return jwt.sign(JSON.stringify(payload), this.secret);
  }
}
