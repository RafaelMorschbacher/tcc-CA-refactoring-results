import { ProfileWithFollowers } from "../../../core/entities/user";

/** Viewer context needed to compute the relationship-specific `following` flag. */
export interface ProfileViewer {
  username: string;
}

export interface ProfileView {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
}

/** Maps a domain profile into the RealWorld `profile` payload. */
export default function profileView(
  user: ProfileWithFollowers,
  viewer?: ProfileViewer
): ProfileView {
  const following = viewer
    ? Boolean(user.followedBy.find((value) => value.username == viewer.username))
    : false;

  return {
    username: user.username,
    bio: user.bio,
    image: user.image,
    following,
  };
}
