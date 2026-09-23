import { Profile, User } from "../../entities/user";
import { UnauthorizedError } from "../../errors";
import { UserRepository } from "../../ports/user-repository";

/**
 * Makes the authenticated user follow the target profile.
 */
export class FollowProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(
    currentUsername: string | undefined,
    targetUsername: string
  ): Promise<{ profile: Profile; viewer: User }> {
    const viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new UnauthorizedError();

    const profile = await this.users.follow(viewer.username, targetUsername);
    return { profile, viewer };
  }
}
