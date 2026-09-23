import { Profile, User } from "../../entities/user";
import { NotFoundError } from "../../errors";
import { UserRepository } from "../../ports/user-repository";

/**
 * Retrieves a public profile, optionally from the point of view of an
 * authenticated user (to resolve the follow flag).
 */
export class GetProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(
    targetUsername: string,
    currentUsername?: string
  ): Promise<{ profile: Profile; viewer: User | null }> {
    const viewer = await this.users.getByUsername(currentUsername);

    const profile = await this.users.getByUsername(targetUsername);
    if (!profile) throw new NotFoundError();

    return { profile, viewer };
  }
}
