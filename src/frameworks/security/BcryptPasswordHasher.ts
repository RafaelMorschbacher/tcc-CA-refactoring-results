import bcrypt from "bcrypt";
import { PasswordHasher } from "../../core/ports/PasswordHasher";

const saltRounds = 10;

/** bcrypt-backed implementation of the {@link PasswordHasher} port. */
export default class BcryptPasswordHasher implements PasswordHasher {
  hash(password: string): string {
    return bcrypt.hashSync(password, saltRounds);
  }

  compare(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }
}
