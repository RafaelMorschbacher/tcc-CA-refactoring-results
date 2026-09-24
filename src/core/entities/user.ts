/**
 * Enterprise business objects for the "user" concept.
 *
 * These are pure domain types: they must not depend on any framework, ORM or
 * outer layer. Persistence adapters are responsible for mapping their own
 * storage representation into (and out of) these shapes.
 */

/** A user account and its core attributes. */
export interface User {
  username: string;
  email: string;
  /** Stored password hash. Never leaves the application through a presenter. */
  password: string;
  bio: string | null;
  image: string | null;
}

/** Minimal reference to a user, used inside relation lists. */
export interface UserRef {
  username: string;
}

/** Reference to an article by its slug, used inside favorite lists. */
export interface ArticleRef {
  slug: string;
}

/**
 * A user's public profile together with the set of users that follow them.
 * This is everything needed to render a profile and to compute the
 * viewer-relative `following` flag.
 */
export interface ProfileWithFollowers {
  username: string;
  bio: string | null;
  image: string | null;
  followedBy: UserRef[];
}

/**
 * A fully loaded user aggregate: the account plus the social relations the
 * application needs in order to authorize actions and render viewer-specific
 * fields (e.g. the feed of followed authors and the favorited-articles set).
 *
 * Structurally it also satisfies {@link ProfileWithFollowers}.
 */
export interface UserAggregate extends User {
  follows: UserRef[];
  followedBy: UserRef[];
  favorites: ArticleRef[];
}
