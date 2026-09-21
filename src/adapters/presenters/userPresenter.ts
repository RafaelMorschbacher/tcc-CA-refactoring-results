import { User } from "../../core/entities";

export function presentUser(user: User, token: string): object {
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
