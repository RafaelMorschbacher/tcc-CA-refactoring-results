import { PrismaClient } from "@prisma/client";

/**
 * The single shared Prisma client instance for the process. This is the
 * concrete database driver in Frameworks & Drivers; the composition root
 * injects it into the Prisma repository adapters.
 */
const prisma = new PrismaClient();

export default prisma;
