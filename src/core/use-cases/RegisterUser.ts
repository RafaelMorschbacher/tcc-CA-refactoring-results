import { User } from "../entities/User";
import { IUserRepository } from "../ports/IUserRepository";
import { IPasswordHasher } from "../ports/IPasswordHasher";

export interface RegisterUserInput {
  username: string;
  email: string;
  password: string;
}

export async function registerUser(
  input: RegisterUserInput,
  userRepository: IUserRepository,
  passwordHasher: IPasswordHasher
): Promise<User> {
  const existingUser = await userRepository.findByEmail(input.email);
  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = passwordHasher.hash(input.password);
  return userRepository.create(input.username, input.email, hashedPassword);
}
