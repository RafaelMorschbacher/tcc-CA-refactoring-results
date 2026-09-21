import * as dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { ITokenService } from "../../core/ports/ITokenService";

dotenv.config();

export class JwtTokenService implements ITokenService {
  private readonly secret: string;

  constructor() {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET missing in environment.");
    this.secret = process.env.JWT_SECRET;
  }

  generate(payload: { username: string; email: string }): string {
    const tokenObject = { user: { username: payload.username, email: payload.email } };
    return jwt.sign(JSON.stringify(tokenObject), this.secret);
  }
}
