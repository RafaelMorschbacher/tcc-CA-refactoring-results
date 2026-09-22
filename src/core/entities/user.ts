/**
 * Enterprise business object representing a platform user.
 * Pure: no dependency on any framework, ORM or delivery mechanism.
 * Relationships are modelled as plain username / slug lists so the business
 * rules never need to know how they are persisted.
 */
export interface User {
  username: string;
  email: string;
  password: string;
  bio: string | null;
  image: string | null;
  /** Usernames of the users this user follows. */
  follows: string[];
  /** Usernames of the users that follow this user. */
  followedBy: string[];
  /** Slugs of the articles this user has favorited. */
  favorites: string[];
}

/**
 * Determines whether `viewer` currently follows `user`.
 * Core business rule shared by every profile/article projection.
 */
export function isFollowedBy(user: User, viewer?: User): boolean {
  if (!viewer) return false;
  return user.followedBy.includes(viewer.username);
}
