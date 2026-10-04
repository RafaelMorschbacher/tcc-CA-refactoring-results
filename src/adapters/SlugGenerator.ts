import { SlugGenerator } from '../core/ports/SlugGenerator';

function slugfy(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export class SimpleSlugGenerator implements SlugGenerator {
  generate(title: string): string {
    const slug = slugfy(title);
    const timestamp = Date.now();
    return `${slug}-${timestamp}`;
  }
}
