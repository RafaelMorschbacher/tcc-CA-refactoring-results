import { User } from "../entities/User";
import { IUserRepository } from "../ports/IUserRepository";

export async function getCurrentUser(
  userId: string,
  userRepository: IUserRepository
): Promise<User> {
  const user = await userRepository.findByUsername(userId);
  if (!user) {
    throw new Error("User not found");
  }
  return user;
}
