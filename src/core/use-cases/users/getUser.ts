import type { IUserRepository } from "../../ports/userRepository";
import type { ITokenService } from "../../ports/tokenService";
import type { UserWithRelations } from "../../entities/user";

export interface GetUserResult {
  user: UserWithRelations;
  token: string;
}

export class GetUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly tokenService: ITokenService
  ) {}

  async execute(username: string): Promise<GetUserResult | null> {
    const user = await this.userRepo.findByUsername(username);
    if (!user) return null;
    const token = this.tokenService.generate(user);
    return { user, token };
  }
}
