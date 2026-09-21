import { User } from "../entities";

export interface TokenService {
  generate(user: User): string;
  verify(token: string): { username: string; email: string } | null;
}
