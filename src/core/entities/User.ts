export class User {
  constructor(
    public username: string,
    public email: string,
    public password: string,
    public bio?: string | null,
    public image?: string | null,
    public follows: string[] = [],
    public followedBy: string[] = [],
    public followedByData: any[] = []
  ) {}
}
