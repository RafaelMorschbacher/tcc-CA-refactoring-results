import { User, UserWithRelations } from "../entities/user";
import { IUserRepository, UpdateUserInput } from "../ports/IUserRepository";
import { IPasswordService } from "../ports/IPasswordService";

export class RegisterUser {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordService: IPasswordService
  ) {}

  async execute(data: { username: string; email: string; password: string }): Promise<User> {
    const hashed = this.passwordService.hash(data.password);
    return this.userRepo.create(data.username, data.email, hashed);
  }
}

export class InvalidCredentialsError extends Error {
  constructor() { super("Invalid credentials"); }
}

export class UserNotFoundError extends Error {
  constructor() { super("User not found"); }
}

export class LoginUser {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordService: IPasswordService
  ) {}

  async execute(email: string, password: string): Promise<UserWithRelations> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new UserNotFoundError();
    if (!this.passwordService.verify(password, user.password)) throw new InvalidCredentialsError();
    return user;
  }
}

export class GetCurrentUser {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(username: string): Promise<UserWithRelations | null> {
    return this.userRepo.findByUsername(username);
  }
}

export class UpdateUser {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordService: IPasswordService
  ) {}

  async execute(username: string, info: UpdateUserInput): Promise<User | null> {
    const data =
      typeof info.password === "string"
        ? { ...info, password: this.passwordService.hash(info.password) }
        : info;
    return this.userRepo.update(username, data);
  }
}
