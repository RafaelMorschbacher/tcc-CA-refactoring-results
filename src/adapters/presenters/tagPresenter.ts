import type { Tag } from "../../core/entities/tag";

export function tagPresenter(tag: Tag): string {
  return tag.tagName;
}
