const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAvatarConsistency() {
  try {
    // 查找超级管理员用户
    const adminUser = await prisma.user.findFirst({
      where: {
        role: 'super_admin'
      },
      include: {
        userProfile: true
      }
    });

    if (!adminUser) {
      console.error('未找到超级管理员用户');
      return;
    }

    console.log('超级管理员信息:', {
      id: adminUser.id,
      username: adminUser.username,
      role: adminUser.role,
      nickname: adminUser.userProfile?.nickname,
      avatar: adminUser.userProfile?.avatar
    });

    // 查找该用户的所有资源
    const adminResources = await prisma.resource.findMany({
      where: {
        userId: adminUser.id
      },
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

    console.log('\n超级管理员的资源:');
    adminResources.forEach(resource => {
      console.log(`资源ID: ${resource.id} | 标题: ${resource.title} | 作者名: ${resource.authorName} | 用户ID: ${resource.userId}`);
      console.log(`  用户信息: ${resource.user ? '存在' : '不存在'}`);
      console.log(`  用户头像: ${resource.user?.userProfile?.avatar || '无'}`);
      console.log(`  生成的默认头像: https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(resource.authorName || 'default')}&backgroundColor=b6e3f4`);
      console.log('-------------------');
    });

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAvatarConsistency();
