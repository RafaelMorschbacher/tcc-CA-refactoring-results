import { User } from "../entities";
import { UserRepository, PasswordHasher } from "../ports";

export class UpdateUserUseCase {
  constructor(
    private userRepository: UserRepository,
    private passwordHasher: PasswordHasher
  ) {}

  async execute(
    username: string,
    updateData: { email?: string; password?: string; bio?: string | null; image?: string | null }
  ): Promise<User> {
    const data = { ...updateData };
    if (data.password) {
      data.password = this.passwordHasher.hash(data.password);
    }
    return this.userRepository.update(username, data);
  }
}
