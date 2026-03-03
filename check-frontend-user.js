const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkFrontendUser() {
  try {
    // 检查前端可能传递的用户ID
    const possibleUserIds = [
      '73db3b4b-3914-4ebd-ad47-e00b64490e73', // test-01
      '88d2e2d0-80c6-4fdd-a470-a864f53f79c5', // userone (超级管理员)
      'system_deleted_user',
      'system_guest_user',
      'mock_user_id'
    ];

    console.log('=== 检查可能的用户ID ===');
    for (const userId of possibleUserIds) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          userProfile: true
        }
      });
      console.log(`${userId} | ${user ? '存在' : '不存在'} | ${user?.username || '无'} | ${user?.userProfile?.nickname || '无'}`);
    }

    // 检查数据库中的所有用户
    const allUsers = await prisma.user.findMany({
      include: {
        userProfile: true
      }
    });

    console.log('\n=== 数据库中的所有用户 ===');
    allUsers.forEach(user => {
      console.log(`${user.id} | ${user.username} | ${user.userProfile?.nickname || '无'} | ${user.userProfile?.avatar ? '有头像' : '无头像'}`);
    });

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkFrontendUser();
