import { NotFoundError } from "../../entities/errors";
import { ProfileWithFollowers, UserAggregate } from "../../entities/user";
import { UserRepository } from "../../ports/UserRepository";

export interface ProfileOutput {
  profile: ProfileWithFollowers;
  /** The requesting user, when authenticated, used to compute `following`. */
  currentUser: UserAggregate | null;
}

/** Fetches a public profile as seen by an optional authenticated viewer. */
export default class GetProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(
    username: string,
    currentUsername: string | undefined
  ): Promise<ProfileOutput> {
    const currentUser = await this.users.findByUsername(currentUsername ?? "");

    const profile = await this.users.findByUsername(username);
    if (!profile) throw new NotFoundError("profile not found");

    return { profile, currentUser };
  }
}
