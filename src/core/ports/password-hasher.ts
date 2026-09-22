/**
 * Port abstracting password hashing. Implemented by an outer-layer adapter
 * (e.g. bcrypt) and injected into the use cases so the algorithm can be
 * swapped without touching core.
 */
export interface PasswordHasher {
  hash(password: string): string;
  compare(password: string, hash: string): boolean;
}
