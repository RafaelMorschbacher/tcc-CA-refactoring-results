import type { PrismaClient } from "@prisma/client";
import { Tag } from "../../../core/entities/tag";
import { TagRepository } from "../../../core/ports/tag-repository";

/**
 * Prisma-backed implementation of the {@link TagRepository} port.
 */
export class PrismaTagRepository implements TagRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async ensure(names: string[]): Promise<Tag[]> {
    const tags: Tag[] = [];
    for (const name of names) {
      const tag = await this.prisma.tag.upsert({
        create: { tagName: name },
        where: { tagName: name },
        update: {},
      });
      tags.push({ name: tag.tagName });
    }
    return tags;
  }

  async list(): Promise<Tag[]> {
    const tags = await this.prisma.tag.findMany();
    return tags.map((tag) => ({ name: tag.tagName }));
  }
}
