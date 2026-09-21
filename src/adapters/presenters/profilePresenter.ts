import { User } from "../../core/entities";

export function presentProfile(user: User, viewerFollowing?: boolean): object {
  return {
    profile: {
      username: user.username,
      bio: user.bio,
      image: user.image,
      following: viewerFollowing || false,
    },
  };
}
