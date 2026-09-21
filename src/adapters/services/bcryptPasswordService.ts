import bcrypt from "bcrypt";
import type { IPasswordService } from "../../core/ports/passwordService";

const SALT_ROUNDS = 10;

export class BcryptPasswordService implements IPasswordService {
  hash(password: string): string {
    return bcrypt.hashSync(password, SALT_ROUNDS);
  }

  compare(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }
}
