const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixResource53() {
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

    console.log('找到超级管理员:', {
      id: adminUser.id,
      username: adminUser.username,
      role: adminUser.role,
      nickname: adminUser.userProfile?.nickname
    });

    // 更新资源ID=53
    const updatedResource = await prisma.resource.update({
      where: { id: 53 },
      data: {
        userId: adminUser.id,
        authorName: adminUser.userProfile?.nickname || adminUser.username
      }
    });

    console.log('更新资源ID=53成功:', {
      id: updatedResource.id,
      title: updatedResource.title,
      authorName: updatedResource.authorName,
      userId: updatedResource.userId
    });

    // 验证更新结果
    const verifyResource = await prisma.resource.findUnique({
      where: { id: 53 },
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

    console.log('验证更新结果:', {
      id: verifyResource?.id,
      title: verifyResource?.title,
      authorName: verifyResource?.authorName,
      userId: verifyResource?.userId,
      user: verifyResource?.user ? `${verifyResource.user.username} (${verifyResource.user.role})` : '无'
    });

  } catch (error) {
    console.error('修复资源ID=53失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixResource53();
