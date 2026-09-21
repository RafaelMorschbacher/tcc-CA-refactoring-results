import { SlugGenerator } from "../../core/ports";

export class SlugGeneratorImpl implements SlugGenerator {
  generate(title: string): string {
    return title
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
}
