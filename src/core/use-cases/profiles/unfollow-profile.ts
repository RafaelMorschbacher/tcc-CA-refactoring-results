import { Profile, User } from "../../entities/user";
import { UnauthorizedError } from "../../errors";
import { UserRepository } from "../../ports/user-repository";

/**
 * Makes the authenticated user unfollow the target profile.
 */
export class UnfollowProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(
    currentUsername: string | undefined,
    targetUsername: string
  ): Promise<{ profile: Profile; viewer: User }> {
    const viewer = await this.users.getByUsername(currentUsername);
    if (!viewer) throw new UnauthorizedError();

    const profile = await this.users.unfollow(viewer.username, targetUsername);
    return { profile, viewer };
  }
}
