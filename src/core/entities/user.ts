/**
 * Enterprise business object representing a registered user.
 *
 * Pure domain type: it has no knowledge of the ORM, the web framework, or any
 * outer layer. Relations are expressed as plain identifier lists so that the
 * business rules can reason about them without a database session.
 */
export interface User {
  username: string;
  email: string;
  /** Hashed password as persisted by the outer layers. */
  password: string;
  bio: string | null;
  image: string | null;
  /** Usernames of the users this user follows. */
  followsUsernames: string[];
  /** Usernames of the users that follow this user. */
  followedByUsernames: string[];
  /** Slugs of the articles this user has favorited. */
  favoriteSlugs: string[];
}

/**
 * Public projection of a user as seen by other users.
 */
export interface Profile {
  username: string;
  bio: string | null;
  image: string | null;
  /** Usernames known to follow this profile. */
  followedByUsernames: string[];
}

/**
 * Core rule: a profile is "followed" by a given user when that user's username
 * appears in the profile's followers. Absence of a viewer means "not followed".
 */
export function isFollowedBy(
  profile: Pick<Profile, "followedByUsernames">,
  viewerUsername?: string
): boolean {
  return viewerUsername
    ? profile.followedByUsernames.includes(viewerUsername)
    : false;
}
