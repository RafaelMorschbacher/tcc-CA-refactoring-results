import { PrismaClient } from "@prisma/client";
import { TagRepository } from "../../core/ports";

export class PrismaTagRepository implements TagRepository {
  constructor(private prisma: PrismaClient) {}

  async listAll(): Promise<string[]> {
    const tags = await this.prisma.tag.findMany();
    return tags.map((t) => t.tagName);
  }
}
