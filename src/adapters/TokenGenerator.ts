import jwt from 'jsonwebtoken';
import { TokenGenerator } from '../core/ports/TokenGenerator';

export class JwtTokenGenerator implements TokenGenerator {
  constructor(private secret: string) {}

  generate(username: string, email: string): string {
    const tokenObject = { user: { username, email } };
    const userJSON = JSON.stringify(tokenObject);
    return jwt.sign(userJSON, this.secret);
  }
}
