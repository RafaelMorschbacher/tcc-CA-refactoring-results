/**
 * Port for password hashing and verification. Abstracts away the concrete
 * hashing library (e.g. bcrypt) so it can be swapped without touching the
 * use cases.
 */
export interface PasswordHasher {
  hash(password: string): string;
  compare(password: string, hash: string): boolean;
}
