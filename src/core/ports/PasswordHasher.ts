export interface PasswordHasher {
  hash(password: string): string;
  compare(password: string, hashed: string): boolean;
}
