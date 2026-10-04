export class Tag {
  constructor(public readonly tagName: string) {}

  static create(tagName: string): Tag {
    return new Tag(tagName);
  }
}
