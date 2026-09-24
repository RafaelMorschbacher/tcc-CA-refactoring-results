/**
 * Enterprise rule: how an article's URL-safe slug is derived from its title.
 * Pure and framework-free so it can be reused and unit-tested in isolation.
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
