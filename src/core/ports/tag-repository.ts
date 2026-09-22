/**
 * Port abstracting tag persistence. Implemented by an outer-layer adapter and
 * injected into the use cases.
 */
export interface TagRepository {
  /** Ensures every tag name exists, returning the persisted tag names. */
  ensure(names: string[]): Promise<string[]>;
  getAll(): Promise<string[]>;
}
