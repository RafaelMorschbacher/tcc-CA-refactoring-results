import { PrismaClient } from "@prisma/client";

/**
 * Concrete Prisma database client (Frameworks & Drivers layer). It is created
 * here and injected into the repository adapters by the composition root.
 */
const prismaClient = new PrismaClient();

export default prismaClient;
