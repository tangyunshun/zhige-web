const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkResources() {
  try {
    // 获取所有资源及其用户信息
    const resources = await prisma.resource.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true
              }
            }
          }
        }
      }
    });

    console.log('=== 所有资源及其用户信息 ===\n');
    resources.forEach(resource => {
      console.log(`资源ID: ${resource.id} | 标题: ${resource.title.substring(0, 30)}...`);
      console.log(`  authorName: ${resource.authorName}`);
      console.log(`  userId: ${resource.userId || 'null'}`);
      console.log(`  关联用户: ${resource.user ? '存在' : '不存在'}`);
      if (resource.user) {
        console.log(`  用户ID: ${resource.user.id}`);
        console.log(`  用户名: ${resource.user.username}`);
        console.log(`  昵称: ${resource.user.userProfile?.nickname || '无'}`);
        console.log(`  头像: ${resource.user.userProfile?.avatar || '无'}`);
      }
      console.log('-------------------');
    });

    // 检查userId为null的资源
    const nullUserResources = await prisma.resource.findMany({
      where: {
        userId: null
      }
    });

    console.log(`\n=== userId为null的资源数量: ${nullUserResources.length} ===`);
    nullUserResources.forEach(resource => {
      console.log(`ID: ${resource.id} | authorName: ${resource.authorName}`);
    });

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkResources();
