import { ITagRepository } from "../../core/ports/ITagRepository";
import prismaClient from "../../frameworks/database/prismaClient";

export class PrismaTagRepository implements ITagRepository {
  async listAll(): Promise<string[]> {
    const tags = await prismaClient.tag.findMany();
    return tags.map((t) => t.tagName);
  }
}
