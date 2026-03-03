const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAvatarConsistency() {
  try {
    // 查询所有资源及其关联的用户信息
    const resources = await prisma.resource.findMany({
      include: {
        user: {
          include: {
            userProfile: true
          }
        }
      },
      orderBy: {
        userId: 'asc'
      }
    });

    console.log('=== 资源与用户关联情况 ===');
    console.log('ID | 标题 | 作者名 | 用户ID | 用户名 | 是否有用户 | 是否有头像');
    console.log('---|---|---|---|---|---|---');

    resources.forEach(resource => {
      console.log(`${resource.id} | ${resource.title.substring(0, 20)}... | ${resource.authorName} | ${resource.userId} | ${resource.user?.username || '无'} | ${!!resource.user ? '是' : '否'} | ${!!resource.user?.userProfile?.avatar ? '是' : '否'}`);
    });

    // 查询所有用户及其头像
    const users = await prisma.user.findMany({
      include: {
        userProfile: true
      }
    });

    console.log('\n=== 用户信息 ===');
    console.log('ID | 用户名 | 昵称 | 是否有头像');
    console.log('---|---|---|---');

    users.forEach(user => {
      console.log(`${user.id} | ${user.username} | ${user.userProfile?.nickname || '无'} | ${!!user.userProfile?.avatar ? '是' : '否'}`);
    });

  } catch (error) {
    console.error('查询数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAvatarConsistency();
