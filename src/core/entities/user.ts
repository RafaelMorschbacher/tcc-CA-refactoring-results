export interface User {
  username: string;
  email: string;
  password: string;
  bio: string | null;
  image: string | null;
}

export interface UserWithRelations extends User {
  follows: User[];
  followedBy: User[];
  favorites: Array<{ slug: string }>;
}

export interface UserProfile {
  username: string;
  bio: string | null;
  image: string | null;
  followedBy: Array<{ username: string }>;
}
