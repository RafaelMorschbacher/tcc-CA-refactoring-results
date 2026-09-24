import { Tag } from "../entities/tag";

/**
 * Persistence port for tags. Owned by the use-case layer; implemented by an
 * outer-layer adapter and injected at runtime.
 */
export interface TagRepository {
  /** Ensure each tag name exists, returning the resulting tags. */
  createMany(names: string[]): Promise<Tag[]>;

  findAll(): Promise<Tag[]>;
}
