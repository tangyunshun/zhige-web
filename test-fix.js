const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testFix() {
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
      console.log('-------------------');
    });

    // 检查资源ID=53的详细信息
    const resource53 = await prisma.resource.findUnique({
      where: { id: 53 }
    });

    console.log('\n=== 资源ID=53详细信息 ===');
    console.log('ID:', resource53?.id);
    console.log('标题:', resource53?.title);
    console.log('作者名:', resource53?.authorName);
    console.log('用户ID:', resource53?.userId);

    // 检查最近上传的资源
    const recentResources = await prisma.resource.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      take: 5,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            role: true,
            userProfile: {
              select: {
                nickname: true
              }
            }
          }
        }
      }
    });

    console.log('\n=== 最近上传的资源 ===');
    recentResources.forEach(resource => {
      console.log(`${resource.id} | ${resource.title.substring(0, 30)}... | ${resource.authorName} | ${resource.userId || 'null'} | ${resource.user ? `${resource.user.username} (${resource.user.role})` : '无'}`);
    });

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testFix();
