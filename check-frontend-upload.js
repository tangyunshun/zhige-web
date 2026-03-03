const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkFrontendUpload() {
  try {
    // 检查数据库中的所有用户
    const users = await prisma.user.findMany({
      include: {
        userProfile: true
      }
    });

    console.log('=== 数据库中的所有用户 ===');
    users.forEach(user => {
      console.log(`${user.id} | ${user.username} | ${user.userProfile?.nickname || '无'} | ${user.userProfile?.avatar ? '有头像' : '无头像'}`);
    });

    // 检查最近上传的资源
    const recentResources = await prisma.resource.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      take: 5
    });

    console.log('\n=== 最近上传的资源 ===');
    recentResources.forEach(resource => {
      console.log(`${resource.id} | ${resource.title.substring(0, 30)}... | ${resource.authorName} | ${resource.userId || 'null'} | ${resource.createdAt}`);
    });

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkFrontendUpload();
