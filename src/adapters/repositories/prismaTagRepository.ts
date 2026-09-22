import { PrismaClient } from "@prisma/client";
import { TagRepository } from "../../core/ports/tag-repository";

/** Prisma-backed implementation of the {@link TagRepository} port. */
export class PrismaTagRepository implements TagRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async ensure(names: string[]): Promise<string[]> {
    const created: string[] = [];
    for (const tagName of names) {
      const tag = await this.prisma.tag.upsert({
        create: { tagName },
        where: { tagName },
        update: {},
      });
      created.push(tag.tagName);
    }
    return created;
  }

  async getAll(): Promise<string[]> {
    const tags = await this.prisma.tag.findMany();
    return tags.map((tag) => tag.tagName);
  }
}
