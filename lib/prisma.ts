import { PrismaClient } from "@prisma/client";

declare global {
<<<<<<< HEAD
=======
  // eslint-disable-next-line no-var
>>>>>>> 7e75e37 (fix merge conflict)
  var prisma: PrismaClient | undefined;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
