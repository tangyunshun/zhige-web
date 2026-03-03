const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkFrontendUserInfo() {
  try {
    // 检查数据库中的用户信息
    const users = await prisma.user.findMany({
      include: {
        userProfile: true
      }
    });

    console.log('=== 数据库中的用户信息 ===');
    users.forEach(user => {
      console.log('用户ID:', user.id);
      console.log('用户名:', user.username);
      console.log('角色:', user.role);
      console.log('昵称:', user.userProfile?.nickname || '无');
      console.log('头像:', user.userProfile?.avatar || '无');
      console.log('-------------------');
    });

    // 模拟前端localStorage中的用户信息
    console.log('\n=== 前端localStorage中可能的用户信息 ===');
    console.log('注意：前端可能存储的是旧的用户信息，导致角色显示不一致');
    console.log('解决方案：前端应该从数据库实时获取用户信息，或者在用户信息变更时更新localStorage');

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkFrontendUserInfo();
