const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserRole() {
  try {
    // 检查用户表结构
    const users = await prisma.user.findMany({
      include: {
        userProfile: true
      }
    });

    console.log('=== 用户详细信息 ===');
    users.forEach(user => {
      console.log('用户ID:', user.id);
      console.log('用户名:', user.username);
      console.log('邮箱:', user.email);
      console.log('角色:', user.role);
      console.log('昵称:', user.userProfile?.nickname || '无');
      console.log('头像:', user.userProfile?.avatar || '无');
      console.log('-------------------');
    });

  } catch (error) {
    console.error('查询用户失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserRole();
