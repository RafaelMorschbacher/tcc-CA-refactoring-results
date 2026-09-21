import bcrypt from "bcrypt";
import { PasswordHasher } from "../../core/ports";

export class BcryptPasswordHasher implements PasswordHasher {
  private saltRounds = 10;

  hash(password: string): string {
    return bcrypt.hashSync(password, this.saltRounds);
  }

  compare(password: string, hashed: string): boolean {
    return bcrypt.compareSync(password, hashed);
  }
}
