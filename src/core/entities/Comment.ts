export class Comment {
  constructor(
    public id: number,
    public createdAt: Date,
    public updatedAt: Date,
    public body: string,
    public authorUsername: string,
    public articleSlug: string,
    public author?: { username: string; bio?: string | null; image?: string | null; following: boolean } | null
  ) {}
}
