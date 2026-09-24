/** The subset of user data embedded in an authentication token. */
export interface TokenUser {
  username: string;
  email: string;
}

/**
 * Port abstracting authentication-token creation. Keeps the use-case layer free
 * of any dependency on a specific token technology (JWT today). The concrete
 * implementation is injected at runtime.
 */
export interface TokenService {
  createToken(user: TokenUser): string;
}
