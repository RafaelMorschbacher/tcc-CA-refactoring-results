import { Profile, User } from "../entities/user";

export interface UserUpdateFields {
  email?: string;
  username?: string;
  password?: string;
  image?: string;
  bio?: string;
}

/**
 * Port for user persistence. Implemented by an adapter in an outer layer and
 * injected into the use cases at the composition root.
 */
export interface UserRepository {
  /** Returns the user with its relations, or null when absent/unspecified. */
  getByUsername(username?: string): Promise<User | null>;
  /** Returns the user with the given email, or null when absent/unspecified. */
  getByEmail(email: string): Promise<User | null>;
  /** Persists a new user with an already-hashed password. */
  create(
    username: string,
    email: string,
    hashedPassword: string
  ): Promise<User>;
  /** Updates a user; returns null when the username is missing. */
  update(username: string, fields: UserUpdateFields): Promise<User | null>;
  /** Makes `currentUsername` follow `targetUsername`; returns the target profile. */
  follow(currentUsername: string, targetUsername: string): Promise<Profile>;
  /** Makes `currentUsername` unfollow `targetUsername`; returns the target profile. */
  unfollow(currentUsername: string, targetUsername: string): Promise<Profile>;
}
