import { User, updateUserProfile as updateUserEntity } from "../entities/User";
import { IUserRepository } from "../ports/IUserRepository";

export interface UpdateUserInput {
  email?: string;
  username?: string;
  password?: string;
  bio?: string | null;
  image?: string | null;
}

export async function updateUser(
  userId: string,
  input: UpdateUserInput,
  userRepository: IUserRepository
): Promise<User> {
  const user = await userRepository.findByUsername(userId);
  if (!user) {
    throw new Error("User not found");
  }

  const updateData: Partial<User> = {};
  if (input.email !== undefined) updateData.email = input.email;
  if (input.username !== undefined) updateData.username = input.username;
  if (input.password !== undefined) updateData.password = input.password;

  const updated = await userRepository.update(user.id, updateData);

  if (input.bio !== undefined || input.image !== undefined) {
    return updateUserEntity(
      updated,
      input.bio !== undefined ? input.bio : updated.bio,
      input.image !== undefined ? input.image : updated.image
    );
  }

  return updated;
}
