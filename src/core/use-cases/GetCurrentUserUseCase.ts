import { UserRepository } from '../ports/UserRepository';

export class GetCurrentUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(username: string): Promise<any> {
    const user = await this.userRepository.findByUsername(username);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }
}
