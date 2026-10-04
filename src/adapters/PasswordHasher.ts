import bcrypt from 'bcrypt';
import { PasswordHasher } from '../core/ports/PasswordHasher';

export class BcryptPasswordHasher implements PasswordHasher {
  private saltRounds = 10;

  hash(password: string): string {
    return bcrypt.hashSync(password, this.saltRounds);
  }

  compare(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }
}
