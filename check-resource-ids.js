const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkResourceIds() {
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
        id: 'asc'
      }
    });

    console.log('=== 所有资源信息 ===');
    console.log('ID | 标题 | 作者名 | 用户ID | 用户名 | 昵称 | 是否有头像');
    console.log('---|---|---|---|---|---|---');

    resources.forEach(resource => {
      console.log(`${resource.id} | ${resource.title.substring(0, 25)}... | ${resource.authorName} | ${resource.userId || 'null'} | ${resource.user?.username || '无'} | ${resource.user?.userProfile?.nickname || '无'} | ${!!resource.user?.userProfile?.avatar ? '是' : '否'}`);
    });

    console.log(`\n总计: ${resources.length} 个资源`);

  } catch (error) {
    console.error('查询资源失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkResourceIds();
