import bcrypt from "bcrypt";
import type { IPasswordHasher } from "../../core/ports/IPasswordHasher";

const SALT_ROUNDS = 10;

export class BcryptPasswordHasher implements IPasswordHasher {
  hash(password: string): string {
    return bcrypt.hashSync(password, SALT_ROUNDS);
  }

  compare(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }
}
