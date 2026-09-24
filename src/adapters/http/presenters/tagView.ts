import { Tag } from "../../../core/entities/tag";

/** Maps a domain tag into its wire representation (its name). */
export default function tagView(tag: Tag): string {
  return tag.tagName;
}
