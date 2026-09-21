export interface ITokenService {
  generate(payload: { username: string; email: string }): string;
}
