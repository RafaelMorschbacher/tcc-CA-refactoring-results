import bcrypt from "bcrypt";
import { IPasswordHasher } from "../../core/ports/IPasswordHasher";

export class BcryptPasswordHasher implements IPasswordHasher {
  hash(password: string): string {
    return bcrypt.hashSync(password, 10);
  }

  compare(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }
}
