export class User {
  constructor(
    public readonly username: string,
    public readonly email: string,
    public readonly hashedPassword: string,
    public readonly bio?: string,
    public readonly image?: string,
  ) {}

  static create(
    username: string,
    email: string,
    hashedPassword: string,
    bio?: string,
    image?: string,
  ): User {
    return new User(username, email, hashedPassword, bio, image);
  }
}
