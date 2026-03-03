const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserInfo() {
  try {
    // 获取所有资源，通过userId关联查询用户信息
    const resources = await prisma.resource.findMany({
      orderBy: { id: 'desc' },
      include: {
        user: {
          include: {
            userProfile: true
          }
        }
      }
    });

    console.log('=== 通过userId关联获取用户信息 ===\n');
    resources.forEach(resource => {
      console.log(`资源ID: ${resource.id}`);
      console.log(`  标题: ${resource.title.substring(0, 20)}...`);
      console.log(`  userId: ${resource.userId}`);
      
      if (resource.user) {
        console.log(`  ✓ 关联用户存在`);
        console.log(`    用户ID: ${resource.user.id}`);
        console.log(`    用户名: ${resource.user.username}`);
        console.log(`    昵称: ${resource.user.userProfile?.nickname || '无'}`);
        console.log(`    头像: ${resource.user.userProfile?.avatar ? '有头像' : '无头像'}`);
        if (resource.user.userProfile?.avatar) {
          console.log(`    头像URL: ${resource.user.userProfile.avatar.substring(0, 50)}...`);
        }
      } else {
        console.log(`  ✗ 关联用户不存在`);
      }
      console.log('');
    });

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserInfo();
