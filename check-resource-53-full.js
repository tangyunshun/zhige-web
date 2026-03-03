const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkResource53Full() {
  try {
    // 查询资源ID=53的详细信息
    const resource = await prisma.resource.findUnique({
      where: { id: 53 }
    });

    if (resource) {
      console.log('=== 资源ID=53详细信息 ===');
      console.log('ID:', resource.id);
      console.log('标题:', resource.title);
      console.log('作者名:', resource.authorName);
      console.log('用户ID:', resource.userId);
      console.log('创建时间:', resource.createdAt);
      console.log('文件URL:', resource.fileUrl);
    } else {
      console.log('资源ID=53不存在');
    }

    // 检查所有资源的用户关联情况
    const resources = await prisma.resource.findMany({
      where: {
        authorName: '云舜'
      },
      orderBy: {
        id: 'desc'
      }
    });

    console.log('\n=== 作者名为"云舜"的资源 ===');
    resources.forEach(resource => {
      console.log(`${resource.id} | ${resource.title.substring(0, 30)}... | ${resource.authorName} | ${resource.userId || 'null'}`);
    });

  } catch (error) {
    console.error('查询资源失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkResource53Full();
