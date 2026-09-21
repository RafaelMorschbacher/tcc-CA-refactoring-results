import type { User } from "../entities/user";

export interface ITokenService {
  generate(user: User): string;
}
