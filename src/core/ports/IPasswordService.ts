export interface IPasswordService {
  hash(password: string): string;
  verify(password: string, hash: string): boolean;
}
