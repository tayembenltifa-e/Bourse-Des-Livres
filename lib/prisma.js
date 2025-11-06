// Réutiliser une instance Prisma dans Next.js
import { PrismaClient } from '@prisma/client';

let prisma;
if (!global.prisma) {
  global.prisma = new PrismaClient();
}
prisma = global.prisma;

export default prisma;