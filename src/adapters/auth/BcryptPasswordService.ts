import bcrypt from "bcrypt";
import { IPasswordService } from "../../core/ports/IPasswordService";

const SALT_ROUNDS = 10;

export class BcryptPasswordService implements IPasswordService {
  hash(password: string): string {
    return bcrypt.hashSync(password, SALT_ROUNDS);
  }

  verify(password: string, hash: string): boolean {
    console.log(password, hash);
    console.log(bcrypt.compareSync(password, hash));
    return bcrypt.compareSync(password, hash);
  }
}
