export class Comment {
  constructor(
    public readonly id: number,
    public readonly body: string,
    public readonly authorUsername: string,
    public readonly articleSlug: string,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {}

  static create(
    id: number,
    body: string,
    authorUsername: string,
    articleSlug: string,
  ): Comment {
    return new Comment(id, body, authorUsername, articleSlug);
  }
}
