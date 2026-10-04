import { User } from "../entities/User";
import { IUserRepository } from "../ports/IUserRepository";
import { IPasswordHasher } from "../ports/IPasswordHasher";

export interface LoginUserInput {
  email: string;
  password: string;
}

export async function loginUser(
  input: LoginUserInput,
  userRepository: IUserRepository,
  passwordHasher: IPasswordHasher
): Promise<User> {
  const user = await userRepository.findByEmail(input.email);
  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isPasswordValid = passwordHasher.compare(input.password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid credentials");
  }

  return user;
}
