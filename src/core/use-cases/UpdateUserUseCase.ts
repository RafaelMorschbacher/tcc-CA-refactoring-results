import { UserRepository } from '../ports/UserRepository';

export class UpdateUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(
    username: string,
    updates: { email?: string; bio?: string; image?: string },
  ): Promise<any> {
    const user = await this.userRepository.findByUsername(username);
    if (!user) {
      throw new Error('User not found');
    }

    if (updates.email && updates.email !== user.email) {
      const existingUserByEmail = await this.userRepository.findByEmail(updates.email);
      if (existingUserByEmail) {
        throw new Error('Email already taken');
      }
    }

    return this.userRepository.update(username, updates);
  }
}
