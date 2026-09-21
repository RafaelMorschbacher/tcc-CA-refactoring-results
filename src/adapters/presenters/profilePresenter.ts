import { User } from "../../core/entities/user";

interface ProfileUser {
  username: string;
  bio: string | null;
  image: string | null;
  followedBy: Array<{ username: string }>;
}

export function profilePresenter(
  user: ProfileUser,
  currentUser?: User | null
) {
  const follows = currentUser
    ? Boolean(user.followedBy.find((u) => u.username === currentUser.username))
    : false;
  return {
    username: user.username,
    bio: user.bio,
    image: user.image,
    following: follows,
  };
}
