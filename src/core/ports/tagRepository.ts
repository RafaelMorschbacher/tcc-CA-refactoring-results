import type { Tag } from "../entities/tag";

export interface ITagRepository {
  findAll(): Promise<Tag[]>;
}
