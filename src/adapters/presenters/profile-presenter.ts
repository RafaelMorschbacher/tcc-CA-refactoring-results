import { isFollowedBy, Profile, User } from "../../core/entities/user";

/**
 * Serializes a profile into the public JSON shape, resolving the viewer's
 * follow flag.
 */
export function profileView(
  profile: Profile,
  viewer?: Pick<User, "username"> | null
) {
  return {
    username: profile.username,
    bio: profile.bio,
    image: profile.image,
    following: isFollowedBy(profile, viewer?.username),
  };
}
