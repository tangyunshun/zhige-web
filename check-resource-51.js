const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkResource51() {
  try {
    // 查询资源ID=51的详细信息
    const resource = await prisma.resource.findUnique({
      where: { id: 51 },
      include: {
        user: {
          include: {
            userProfile: true
          }
        }
      }
    });

    if (resource) {
      console.log('=== 资源ID=51详细信息 ===');
      console.log('ID:', resource.id);
      console.log('标题:', resource.title);
      console.log('作者名:', resource.authorName);
      console.log('用户ID:', resource.userId);
      console.log('关联用户:');
      console.log('  用户名:', resource.user?.username);
      console.log('  昵称:', resource.user?.userProfile?.nickname || '无');
      console.log('  头像:', resource.user?.userProfile?.avatar || '无');
      console.log('  是否有头像:', !!resource.user?.userProfile?.avatar);
      console.log('文件类型:', resource.fileType);
      console.log('文件大小:', resource.fileSize);
      console.log('文件URL:', resource.fileUrl);
      console.log('创建时间:', resource.createdAt);
    } else {
      console.log('资源ID=51不存在');
    }

    // 检查test-01用户的详细信息
    const testUser = await prisma.user.findUnique({
      where: { id: '73db3b4b-3914-4ebd-ad47-e00b64490e73' },
      include: {
        userProfile: true
      }
    });

    if (testUser) {
      console.log('\n=== test-01用户详细信息 ===');
      console.log('用户ID:', testUser.id);
      console.log('用户名:', testUser.username);
      console.log('昵称:', testUser.userProfile?.nickname || '无');
      console.log('头像:', testUser.userProfile?.avatar || '无');
      console.log('是否有头像:', !!testUser.userProfile?.avatar);
    }

  } catch (error) {
    console.error('查询资源失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkResource51();
