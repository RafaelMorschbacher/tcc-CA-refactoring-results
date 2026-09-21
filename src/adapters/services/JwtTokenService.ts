import jwt from "jsonwebtoken";
import { User } from "../../core/entities";
import { TokenService } from "../../core/ports";

export class JwtTokenService implements TokenService {
  constructor(private jwtSecret: string) {}

  generate(user: User): string {
    const tokenObject = { user: { username: user.username, email: user.email } };
    const userJSON = JSON.stringify(tokenObject);
    return jwt.sign(userJSON, this.jwtSecret);
  }

  verify(token: string): { username: string; email: string } | null {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as any;
      if (typeof decoded === "string") {
        const parsed = JSON.parse(decoded);
        return parsed.user;
      }
      return decoded.user || null;
    } catch {
      return null;
    }
  }
}
