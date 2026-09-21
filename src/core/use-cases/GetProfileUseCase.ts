import { User } from "../entities";
import { UserRepository } from "../ports";

export class GetProfileUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(username: string): Promise<User> {
    const user = await this.userRepository.findByUsername(username);
    if (!user) throw new Error("Profile not found");
    return user;
  }
}
