import bcrypt from "bcrypt";
import { PasswordHasher } from "../../core/ports/password-hasher";

/**
 * {@link PasswordHasher} implementation backed by bcrypt.
 */
export class BcryptPasswordHasher implements PasswordHasher {
  private readonly saltRounds = 10;

  hash(password: string): string {
    return bcrypt.hashSync(password, this.saltRounds);
  }

  compare(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }
}
