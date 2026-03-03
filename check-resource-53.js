const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkResource53() {
  try {
    // 查询资源ID=53的详细信息
    const resource = await prisma.resource.findUnique({
      where: { id: 53 },
      include: {
        user: {
          include: {
            userProfile: true
          }
        }
      }
    });

    if (resource) {
      console.log('=== 资源ID=53详细信息 ===');
      console.log('ID:', resource.id);
      console.log('标题:', resource.title);
      console.log('作者名:', resource.authorName);
      console.log('用户ID:', resource.userId);
      console.log('关联用户:');
      console.log('  用户名:', resource.user?.username);
      console.log('  昵称:', resource.user?.userProfile?.nickname || '无');
      console.log('  头像:', resource.user?.userProfile?.avatar || '无');
      console.log('  是否有头像:', !!resource.user?.userProfile?.avatar);
      console.log('创建时间:', resource.createdAt);
    } else {
      console.log('资源ID=53不存在');
    }

    // 检查超级管理员用户的详细信息
    const superAdmin = await prisma.user.findFirst({
      where: {
        userProfile: {
          nickname: '云舜'
        }
      },
      include: {
        userProfile: true
      }
    });

    if (superAdmin) {
      console.log('\n=== 超级管理员用户详细信息 ===');
      console.log('用户ID:', superAdmin.id);
      console.log('用户名:', superAdmin.username);
      console.log('昵称:', superAdmin.userProfile?.nickname || '无');
      console.log('头像:', superAdmin.userProfile?.avatar || '无');
      console.log('是否有头像:', !!superAdmin.userProfile?.avatar);
    }

  } catch (error) {
    console.error('查询资源失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkResource53();
