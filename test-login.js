// 测试登录状态的脚本
const { db } = require('./src/lib/db');

async function testLoginStatus() {
  console.log('测试登录状态...');
  
  try {
    // 测试数据库连接
    const users = await db.user.findMany({ take: 5 });
    console.log('数据库连接成功，找到用户:', users.length);
    
    // 测试用户角色
    const userRoles = await db.userRole.findMany();
    console.log('用户角色:', userRoles);
    
    // 测试具体用户
    const superAdmin = await db.user.findUnique({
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
    console.log('超级管理员用户:', superAdmin);
    
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await db.$disconnect();
  }
}

testLoginStatus();
