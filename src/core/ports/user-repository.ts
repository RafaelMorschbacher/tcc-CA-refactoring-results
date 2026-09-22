import { User } from "../entities/user";

export type UserUpdateFields = Partial<
  Pick<User, "email" | "username" | "password" | "bio" | "image">
>;

/**
 * Port abstracting user persistence. Implemented by an outer-layer adapter and
 * injected into the use cases, so the ORM can be swapped without touching core.
 */
export interface UserRepository {
  getByUsername(username: string): Promise<User | null>;
  getByEmail(email: string): Promise<User | null>;
  create(username: string, email: string, hashedPassword: string): Promise<User>;
  update(username: string, fields: UserUpdateFields): Promise<User | null>;
  /** Makes `currentUsername` follow `targetUsername`; returns the target profile. */
  follow(currentUsername: string, targetUsername: string): Promise<User>;
  /** Makes `currentUsername` unfollow `targetUsername`; returns the target profile. */
  unfollow(currentUsername: string, targetUsername: string): Promise<User>;
}
