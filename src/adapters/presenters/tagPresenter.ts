import type { Tag } from "../../core/entities/tag";

export function presentTag(tag: Tag): string {
  return tag.tagName;
}
