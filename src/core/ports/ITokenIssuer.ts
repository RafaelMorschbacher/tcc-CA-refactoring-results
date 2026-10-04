import { User } from "../entities/User";

export interface ITokenIssuer {
  issue(user: User): string;
  verify(token: string): { id: string } | null;
}
