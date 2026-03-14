const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUserCount() {
  try {
    console.log('正在连接数据库...');
    const userCount = await prisma.user.count();
    const activeUserCount = await prisma.user.count({ where: { status: 'active' } });
    console.log(`总用户数: ${userCount}`);
    console.log(`活跃用户数: ${activeUserCount}`);
    await prisma.$disconnect();
  } catch (error) {
    console.error('查询用户数量失败:', error);
    await prisma.$disconnect();
  }
}

checkUserCount();
