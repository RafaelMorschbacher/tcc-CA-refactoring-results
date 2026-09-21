import { UserWithRelations } from "../entities/user";
import { IUserRepository } from "../ports/IUserRepository";

export class GetProfile {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(
    username: string
  ): Promise<UserWithRelations | null> {
    return this.userRepo.findByUsername(username);
  }
}

export class FollowUser {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(
    currentUsername: string,
    targetUsername: string
  ): Promise<UserWithRelations> {
    return this.userRepo.follow(currentUsername, targetUsername);
  }
}

export class UnfollowUser {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(
    currentUsername: string,
    targetUsername: string
  ): Promise<UserWithRelations> {
    return this.userRepo.unfollow(currentUsername, targetUsername);
  }
}
