import { PrismaClient } from '@prisma/client';

// 扩展全局对象，防止开发环境下热重载导致产生多个 Prisma 实例（报 Too many connections 错误）
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query', 'error', 'warn'], // 开启日志，方便调试
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;