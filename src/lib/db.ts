import { PrismaClient } from '@prisma/client';

// 确保全局单例模式正确实现
type GlobalPrisma = {
  prisma: PrismaClient | undefined;
};

const globalForPrisma = global as unknown as GlobalPrisma;

// 确保只创建一个PrismaClient实例
export const db = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// 存储到全局，避免重复创建
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}
