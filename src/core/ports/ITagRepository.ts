import { Tag } from "../entities/tag";

export interface ITagRepository {
  findAll(): Promise<Tag[]>;
  upsertMany(tags: string[]): Promise<Tag[]>;
}
