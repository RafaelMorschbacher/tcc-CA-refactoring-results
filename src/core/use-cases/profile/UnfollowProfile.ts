import { UnauthorizedError } from "../../entities/errors";
import { ProfileWithFollowers, UserAggregate } from "../../entities/user";
import { UserRepository } from "../../ports/UserRepository";

export interface ProfileOutput {
  profile: ProfileWithFollowers;
  currentUser: UserAggregate;
}

/** Makes the authenticated user stop following the given profile. */
export default class UnfollowProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(
    username: string,
    currentUsername: string | undefined
  ): Promise<ProfileOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");
    if (!currentUser) throw new UnauthorizedError();

    const profile = await this.users.unfollow(currentUser.username, username);
    return { profile, currentUser };
  }
}
