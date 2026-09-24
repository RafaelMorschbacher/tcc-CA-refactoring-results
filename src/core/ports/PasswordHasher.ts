/**
 * Port abstracting password hashing. Lets the use-case layer hash and verify
 * passwords without depending on a concrete crypto library (bcrypt today, some
 * other algorithm tomorrow). The implementation is injected at runtime.
 */
export interface PasswordHasher {
  hash(password: string): string;
  compare(password: string, hash: string): boolean;
}
