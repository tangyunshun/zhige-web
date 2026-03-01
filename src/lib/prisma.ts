import { db } from './db';

// 导出与 db 相同的实例，确保所有地方使用同一个数据库连接
export const prisma = db;