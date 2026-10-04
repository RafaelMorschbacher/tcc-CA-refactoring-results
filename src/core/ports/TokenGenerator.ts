export interface TokenGenerator {
  generate(username: string, email: string): string;
}
