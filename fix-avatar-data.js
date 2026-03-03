const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixAvatarData() {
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

    // 2. 查找所有作者名为"超级管理员"但userId为null或错误的资源
    const resourcesToFix = await prisma.resource.findMany({
      where: {
        authorName: '超级管理员',
        userId: {
          not: superAdmin.id
        }
      }
    });

    console.log(`找到 ${resourcesToFix.length} 个需要修复的资源`);

    // 3. 修复这些资源的userId和authorName
    for (const resource of resourcesToFix) {
      console.log(`修复资源: ${resource.id} - ${resource.title}`);
      
      await prisma.resource.update({
        where: {
          id: resource.id
        },
        data: {
          userId: superAdmin.id,
          authorName: superAdmin.userProfile?.nickname || superAdmin.username
        }
      });
    }

    console.log('修复完成！');

    // 4. 验证修复结果
    const fixedResources = await prisma.resource.findMany({
      where: {
        userId: superAdmin.id
      },
      include: {
        user: {
          include: {
            userProfile: true
          }
        }
      }
    });

    console.log('\n=== 修复后的超级管理员资源 ===');
    fixedResources.forEach(resource => {
      console.log(`${resource.id} | ${resource.title.substring(0, 30)}... | ${resource.authorName} | ${resource.userId} | 头像: ${!!resource.user?.userProfile?.avatar ? '是' : '否'}`);
    });

  } catch (error) {
    console.error('修复数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixAvatarData();
