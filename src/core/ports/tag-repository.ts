import { Tag } from "../entities/tag";

/**
 * Port for tag persistence. Implemented by an adapter in an outer layer.
 */
export interface TagRepository {
  /** Ensures every name exists as a tag and returns the resulting tags. */
  ensure(names: string[]): Promise<Tag[]>;
  /** Returns every known tag. */
  list(): Promise<Tag[]>;
}
