import { User } from '../entities/User';
import { UserRepository } from '../ports/UserRepository';
import { PasswordHasher } from '../ports/PasswordHasher';
import { TokenGenerator } from '../ports/TokenGenerator';

export class RegisterUserUseCase {
  constructor(
    private userRepository: UserRepository,
    private passwordHasher: PasswordHasher,
    private tokenGenerator: TokenGenerator,
  ) {}

  async execute(email: string, username: string, password: string): Promise<{ user: User; token: string }> {
    const existingUserByEmail = await this.userRepository.findByEmail(email);
    if (existingUserByEmail) {
      throw new Error('Email already taken');
    }

    const existingUserByUsername = await this.userRepository.findByUsername(username);
    if (existingUserByUsername) {
      throw new Error('Username already taken');
    }

    const hashedPassword = this.passwordHasher.hash(password);
    const user = User.create(username, email, hashedPassword);
    const savedUser = await this.userRepository.create(user);

    const token = this.tokenGenerator.generate(savedUser.username, savedUser.email);

    return { user: savedUser, token };
  }
}
