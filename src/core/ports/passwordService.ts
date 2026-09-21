export interface IPasswordService {
  hash(password: string): string;
  compare(password: string, hash: string): boolean;
}
