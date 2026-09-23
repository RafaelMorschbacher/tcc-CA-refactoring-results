import { User } from "../../core/entities/user";

/**
 * Serializes a user together with its authentication token into the JSON
 * envelope expected by the API.
 */
export function userView(
  user: Pick<User, "email" | "username" | "bio" | "image">,
  token: string
) {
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
