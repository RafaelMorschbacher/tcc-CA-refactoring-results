import { User } from "../entities/user";

/**
 * Port abstracting authentication-token creation. Implemented by an
 * outer-layer adapter (e.g. JWT) and injected into the use cases.
 */
export interface TokenService {
  createToken(user: Pick<User, "username" | "email">): string;
}
