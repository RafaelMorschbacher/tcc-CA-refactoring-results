/**
 * Port for issuing authentication tokens. Abstracts away the concrete signing
 * library (e.g. JWT) so it can be swapped without touching the use cases.
 */
export interface TokenService {
  createToken(user: { username: string; email: string }): string;
}
