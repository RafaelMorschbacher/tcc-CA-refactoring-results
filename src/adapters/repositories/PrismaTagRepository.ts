import type { PrismaClient } from "@prisma/client";
import type { ITagRepository } from "../../core/ports/ITagRepository";
import type { Tag } from "../../core/entities/tag";

export class PrismaTagRepository implements ITagRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(): Promise<Tag[]> {
    const tags = await this.prisma.tag.findMany();
    return tags.map((t) => ({ tagName: t.tagName }));
  }
}
