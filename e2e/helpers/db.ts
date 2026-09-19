import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function clearDatabase(): Promise<void> {
  await prisma.$executeRaw`TRUNCATE "User", "Article", "Comment", "Tag" CASCADE`;
}

export async function disconnectDb(): Promise<void> {
  await prisma.$disconnect();
}
