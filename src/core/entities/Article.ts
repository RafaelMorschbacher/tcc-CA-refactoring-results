export class Article {
  constructor(
    public readonly slug: string,
    public readonly title: string,
    public readonly description: string,
    public readonly body: string,
    public readonly authorUsername: string,
    public readonly tagList: string[],
    public readonly favoriteCount: number = 0,
    public readonly favorited: boolean = false,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {}

  static create(
    slug: string,
    title: string,
    description: string,
    body: string,
    authorUsername: string,
    tagList: string[] = [],
    favoriteCount: number = 0,
    favorited: boolean = false,
  ): Article {
    return new Article(
      slug,
      title,
      description,
      body,
      authorUsername,
      tagList,
      favoriteCount,
      favorited,
    );
  }
}
