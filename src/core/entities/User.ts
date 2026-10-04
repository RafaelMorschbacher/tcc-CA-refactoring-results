export interface User {
  id: string;
  email: string;
  username: string;
  password: string;
  bio: string | null;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export function createUser(
  id: string,
  email: string,
  username: string,
  password: string
): User {
  return {
    id,
    email,
    username,
    password,
    bio: null,
    image: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function updateUserProfile(
  user: User,
  bio: string | null,
  image: string | null
): User {
  return {
    ...user,
    bio,
    image,
    updatedAt: new Date(),
  };
}
