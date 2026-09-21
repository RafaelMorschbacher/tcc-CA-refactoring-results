import { User } from "../entities";
import { UserRepository } from "../ports";

export class GetCurrentUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(username: string): Promise<User> {
    const user = await this.userRepository.findByUsername(username);
    if (!user) throw new Error("User not found");
    return user;
  }
}
