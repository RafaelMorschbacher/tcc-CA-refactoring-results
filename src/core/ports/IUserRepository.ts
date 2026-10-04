import { User } from "../entities/User";

export interface IUserRepository {
  create(username: string, email: string, password: string): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  update(id: string, data: Partial<User>): Promise<User>;
}
