const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSystemUsers() {
  try {
    // 查询所有用户
    const users = await prisma.user.findMany({
      include: {
        userProfile: true
      }
    });

    console.log('=== 所有用户 ===');
    users.forEach(user => {
      console.log(`${user.id} | ${user.username} | ${user.userProfile?.nickname || '无'} | ${user.userProfile?.avatar ? '有头像' : '无头像'}`);
    });

    // 检查是否存在 system_deleted_user
    const systemDeletedUser = await prisma.user.findUnique({
      where: { id: 'system_deleted_user' }
    });

    console.log('\n=== 系统用户检查 ===');
    console.log('system_deleted_user 存在:', !!systemDeletedUser);

  } catch (error) {
    console.error('查询用户失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSystemUsers();
