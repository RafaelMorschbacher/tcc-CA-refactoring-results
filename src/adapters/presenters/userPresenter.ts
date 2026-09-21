import type { User } from "../../core/entities/user";

export function userPresenter(user: User, token: string) {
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
