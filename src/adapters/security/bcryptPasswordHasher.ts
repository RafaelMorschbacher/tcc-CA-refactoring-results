import bcrypt from "bcrypt";
import { PasswordHasher } from "../../core/ports/password-hasher";

const SALT_ROUNDS = 10;

/** bcrypt-backed implementation of the {@link PasswordHasher} port. */
export class BcryptPasswordHasher implements PasswordHasher {
  hash(password: string): string {
    return bcrypt.hashSync(password, SALT_ROUNDS);
  }

  compare(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }
}
