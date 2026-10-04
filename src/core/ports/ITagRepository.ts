export interface ITagRepository {
  listAll(): Promise<string[]>;
}
