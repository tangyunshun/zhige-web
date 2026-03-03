const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixRemainingResources() {
  try {
    // 1. 找到超级管理员用户
    const superAdmin = await prisma.user.findFirst({
      where: {
        userProfile: {
          nickname: '超级管理员'
        }
      },
      include: {
        userProfile: true
      }
    });

    if (!superAdmin) {
      console.error('未找到超级管理员用户');
      return;
    }

    console.log('找到超级管理员:', {
      id: superAdmin.id,
      username: superAdmin.username,
      nickname: superAdmin.userProfile?.nickname,
      hasAvatar: !!superAdmin.userProfile?.avatar
    });

    // 2. 修复指定的资源（ID 33和35）
    const resourceIdsToFix = [33, 35];

    for (const resourceId of resourceIdsToFix) {
      const resource = await prisma.resource.findUnique({
        where: { id: resourceId }
      });

      if (resource) {
        console.log(`修复资源: ${resourceId} - ${resource.title}`);
        
        await prisma.resource.update({
          where: {
            id: resourceId
          },
          data: {
            userId: superAdmin.id,
            authorName: superAdmin.userProfile?.nickname || superAdmin.username
          }
        });
      } else {
        console.log(`资源 ${resourceId} 不存在`);
      }
    }

    console.log('修复完成！');

    // 3. 验证修复结果
    const allSuperAdminResources = await prisma.resource.findMany({
      where: {
        userId: superAdmin.id
      },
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

    console.log('\n=== 所有超级管理员资源 ===');
    allSuperAdminResources.forEach(resource => {
      console.log(`${resource.id} | ${resource.title.substring(0, 30)}... | ${resource.authorName} | ${resource.userId} | 头像: ${!!resource.user?.userProfile?.avatar ? '是' : '否'}`);
    });

  } catch (error) {
    console.error('修复数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixRemainingResources();
