import { User, isFollowedBy } from "../../core/entities/user";

/** Projects a user into the public profile shape returned by the API. */
export default function profileViewer(user: User, currentUser?: User) {
  return {
    username: user.username,
    bio: user.bio,
    image: user.image,
    following: isFollowedBy(user, currentUser),
  };
}
