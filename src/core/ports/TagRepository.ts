export interface TagRepository {
  listAll(): Promise<string[]>;
}
