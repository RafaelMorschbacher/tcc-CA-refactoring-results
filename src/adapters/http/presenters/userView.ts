import { User } from "../../../core/entities/user";

/** Maps a domain user plus a freshly issued token into the `user` payload. */
export default function userView(user: User, token: string) {
  return {
    user: {
      email: user.email,
      token,
      username: user.username,
      bio: user.bio,
      image: user.image,
    },
  };
}
