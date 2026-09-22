import { User } from "../../entities/user";
import { NotFoundError, UnauthorizedError } from "../../entities/errors";
import { UserRepository } from "../../ports/user-repository";

export interface ProfileResult {
  profile: User;
  currentUser?: User;
}

/** Returns a profile, optionally enriched with the viewer's follow state. */
export class GetProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(username: string, currentUsername?: string): Promise<ProfileResult> {
    const currentUser = currentUsername
      ? await this.users.getByUsername(currentUsername)
      : null;
    const profile = await this.users.getByUsername(username);
    if (!profile) throw new NotFoundError("profile not found");
    return { profile, currentUser: currentUser ?? undefined };
  }
}

/** Makes the authenticated user follow the given profile. */
export class FollowProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(username: string, currentUsername?: string): Promise<ProfileResult> {
    const currentUser = await this.users.getByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");
    const profile = await this.users.follow(currentUser.username, username);
    return { profile, currentUser };
  }
}

/** Makes the authenticated user unfollow the given profile. */
export class UnfollowProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(username: string, currentUsername?: string): Promise<ProfileResult> {
    const currentUser = await this.users.getByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError("not authenticated");
    const profile = await this.users.unfollow(currentUser.username, username);
    return { profile, currentUser };
  }
}
