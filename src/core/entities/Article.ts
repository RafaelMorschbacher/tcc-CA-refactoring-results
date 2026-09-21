export class Article {
  constructor(
    public slug: string,
    public title: string,
    public description: string,
    public body: string,
    public authorUsername: string,
    public tagList: string[] = [],
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date(),
    public favoritedBy: string[] = [],
    public author?: { username: string; bio?: string | null; image?: string | null; following: boolean } | null
  ) {}
}
