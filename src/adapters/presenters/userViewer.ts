import { User } from "../../core/entities/user";

/** Projects the authenticated user (with token) into the API response shape. */
export default function userViewer(user: User, token: string) {
  return {
    user: {
      email: user.email,
      token: token,
      username: user.username,
      bio: user.bio,
      image: user.image,
    },
  };
}
