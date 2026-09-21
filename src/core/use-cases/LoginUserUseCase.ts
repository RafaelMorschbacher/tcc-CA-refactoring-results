import { User } from "../entities";
import { UserRepository, PasswordHasher, TokenService } from "../ports";

export class LoginUserUseCase {
  constructor(
    private userRepository: UserRepository,
    private passwordHasher: PasswordHasher,
    private tokenService: TokenService
  ) {}

  async execute(email: string, password: string): Promise<{ user: User; token: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new Error("Invalid email or password");

    if (!this.passwordHasher.compare(password, user.password)) {
      throw new Error("Invalid email or password");
    }

    const token = this.tokenService.generate(user);
    return { user, token };
  }
}
