import type { PrismaClient } from "@prisma/client";
import { Tag } from "../../core/entities/tag";
import { TagRepository } from "../../core/ports/TagRepository";
import { toTag } from "./prismaMappers";

/** Prisma-backed implementation of {@link TagRepository}. */
export default class PrismaTagRepository implements TagRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createMany(names: string[]): Promise<Tag[]> {
    const createdTags: Tag[] = [];
    for (const tag of names) {
      const created = await this.prisma.tag.upsert({
        create: { tagName: tag },
        where: { tagName: tag },
        update: {},
      });
      createdTags.push(toTag(created));
    }
    return createdTags;
  }

  async findAll(): Promise<Tag[]> {
    const tags = await this.prisma.tag.findMany();
    return tags.map(toTag);
  }
}
