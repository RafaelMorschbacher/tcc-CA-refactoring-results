import type { UserWithRelations } from "../../core/entities/user";

export function profilePresenter(
  profile: UserWithRelations,
  currentUser?: { username: string } | null
) {
  const following = currentUser
    ? profile.followedBy.some((u) => u.username === currentUser.username)
    : false;

  return {
    username: profile.username,
    bio: profile.bio,
    image: profile.image,
    following,
  };
}
