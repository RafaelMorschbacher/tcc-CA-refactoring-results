import jwt from "jsonwebtoken";
import { User } from "../../core/entities/User";
import { ITokenIssuer } from "../../core/ports/ITokenIssuer";

export class JWTTokenIssuer implements ITokenIssuer {
  private secret: string;

  constructor(secret: string) {
    this.secret = secret;
    if (!secret) {
      throw new Error("JWT_SECRET missing");
    }
  }

  issue(user: User): string {
    const tokenObject = {
      user: { username: user.username, email: user.email },
    };
    return jwt.sign(JSON.stringify(tokenObject), this.secret);
  }

  verify(token: string): { id: string } | null {
    try {
      const decoded = jwt.verify(token, this.secret) as any;
      if (typeof decoded === "string") {
        const parsed = JSON.parse(decoded);
        return { id: parsed.user.username };
      }
      return { id: decoded.user.username };
    } catch {
      return null;
    }
  }
}
