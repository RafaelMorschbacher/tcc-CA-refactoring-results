import { PrismaClient } from "@prisma/client";
import { Tag } from "../../core/entities/tag";
import { ITagRepository } from "../../core/ports/ITagRepository";

export class PrismaTagRepository implements ITagRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(): Promise<Tag[]> {
    return this.prisma.tag.findMany();
  }

  async upsertMany(tags: string[]): Promise<Tag[]> {
    const created: Tag[] = [];
    for (const tagName of tags) {
      created.push(
        await this.prisma.tag.upsert({
          create: { tagName },
          where: { tagName },
          update: {},
        })
      );
    }
    return created;
  }
}
