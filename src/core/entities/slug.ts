/**
 * Converts an input text to a uri safe string.
 * Enterprise rule owned by the Article concept: the slug is derived from the
 * title regardless of how (or whether) it is later persisted.
 * @param text text to convert to a slug
 * @returns the slug string
 */
export default function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
