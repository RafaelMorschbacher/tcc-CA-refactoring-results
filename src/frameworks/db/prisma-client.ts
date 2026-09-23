import { PrismaClient } from "@prisma/client";

/**
 * Creates the Prisma client used as the concrete database driver. This is a
 * Frameworks & Drivers detail; it is instantiated at the composition root and
 * injected into the repository adapters.
 */
export function createPrismaClient(): PrismaClient {
  return new PrismaClient();
}
