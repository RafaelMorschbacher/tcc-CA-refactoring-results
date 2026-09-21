import type { IUserRepository } from "../../ports/userRepository";
import type { IPasswordService } from "../../ports/passwordService";
import type { ITokenService } from "../../ports/tokenService";
import type { User } from "../../entities/user";

export interface UpdateUserFields {
  email?: string;
  username?: string;
  password?: string;
  bio?: string;
  image?: string;
}

export interface UpdateUserResult {
  user: User;
  token: string;
}

export class UpdateUserUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordService: IPasswordService,
    private readonly tokenService: ITokenService
  ) {}

  async execute(
    currentUsername: string,
    fields: UpdateUserFields
  ): Promise<UpdateUserResult | null> {
    const updateFields =
      typeof fields.password === "string"
        ? { ...fields, password: this.passwordService.hash(fields.password) }
        : fields;

    const user = await this.userRepo.update(currentUsername, updateFields);
    if (!user) return null;
    const token = this.tokenService.generate(user);
    return { user, token };
  }
}
