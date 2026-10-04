import { PrismaClient } from '@prisma/client';
import { TagRepository } from '../../core/ports/TagRepository';

export class PrismaTagRepository implements TagRepository {
  constructor(private prisma: PrismaClient) {}

  async findOrCreateByNames(names: string[]): Promise<any[]> {
    const tags = await Promise.all(
      names.map(name =>
        this.prisma.tag.upsert({
          where: { tagName: name },
          update: {},
          create: { tagName: name },
        }),
      ),
    );
    return tags;
  }

  async findAll(): Promise<any[]> {
    return this.prisma.tag.findMany();
  }
}
