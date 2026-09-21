import type { UserProfile } from "../../core/entities/user";

export function presentProfile(
  profile: UserProfile,
  currentUsername?: string
) {
  const following = currentUsername
    ? Boolean(profile.followedBy.find((u) => u.username === currentUsername))
    : false;
  return {
    username: profile.username,
    bio: profile.bio,
    image: profile.image,
    following,
  };
}
