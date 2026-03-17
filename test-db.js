// 测试数据库连接的脚本
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testDatabase() {
  console.log('测试数据库连接...');
  
  try {
    // 测试数据库连接
    await prisma.$connect();
    console.log('数据库连接成功');
    
    // 测试用户表
    const users = await prisma.user.findMany({ take: 5 });
    console.log('用户列表:', users);
    
    // 测试用户角色表
    const userRoles = await prisma.userRole.findMany({
      include: {
        role: true
      }
    });
    console.log('用户角色:', userRoles);
    
    // 测试具体用户
    const user1 = await prisma.user.findUnique({
      where: { id: 'user1' },
      include: {
        userProfile: true,
        userRoles: {
          include: {
            role: true
          }
        }
      }
    });
    console.log('用户1详情:', user1);
    
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();
