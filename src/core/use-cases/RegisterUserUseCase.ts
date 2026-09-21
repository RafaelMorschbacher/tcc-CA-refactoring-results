import { User } from "../entities";
import { UserRepository, PasswordHasher, TokenService } from "../ports";

export class RegisterUserUseCase {
  constructor(
    private userRepository: UserRepository,
    private passwordHasher: PasswordHasher,
    private tokenService: TokenService
  ) {}

  async execute(username: string, email: string, password: string): Promise<{ user: User; token: string }> {
    const hashedPassword = this.passwordHasher.hash(password);
    const user = await this.userRepository.create(username, email, hashedPassword);
    const token = this.tokenService.generate(user);
    return { user, token };
  }
}
