import { ProfileWithFollowers, User, UserAggregate } from "../entities/user";

/** Fields that may be updated on a user account. */
export interface UserUpdateData {
  email?: string;
  username?: string;
  password?: string;
  image?: string;
  bio?: string;
}

/**
 * Persistence port for users. Defined by the use-case layer in terms of domain
 * entities; a concrete adapter (e.g. a Prisma-backed repository) implements it
 * and is injected at runtime. Swapping the underlying datastore requires only a
 * new implementation of this interface — no change to any entity or use case.
 */
export interface UserRepository {
  create(username: string, email: string, passwordHash: string): Promise<User>;

  findByUsername(username: string): Promise<UserAggregate | null>;

  findByEmail(email: string): Promise<UserAggregate | null>;

  update(username: string, data: UserUpdateData): Promise<User | null>;

  /** Make `currentUsername` follow `targetUsername`, returning the target. */
  follow(
    currentUsername: string,
    targetUsername: string
  ): Promise<ProfileWithFollowers>;

  /** Make `currentUsername` stop following `targetUsername`. */
  unfollow(
    currentUsername: string,
    targetUsername: string
  ): Promise<ProfileWithFollowers>;
}
