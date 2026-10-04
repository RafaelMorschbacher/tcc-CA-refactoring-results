export interface TagRepository {
  findOrCreateByNames(names: string[]): Promise<any[]>;
  findAll(): Promise<any[]>;
}
