const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAllResources() {
  try {
    // 获取所有资源及其用户信息
    const resources = await prisma.resource.findMany({
      orderBy: { createdAt: 'desc' },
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

    console.log('=== 所有资源及其用户信息 ===\n');
    let count = 0;
    resources.forEach(resource => {
      count++;
      console.log(`【资源 ${resource.id}】`);
      console.log(`  标题: ${resource.title}`);
      console.log(`  authorName: "${resource.authorName}"`);
      console.log(`  userId: ${resource.userId || 'null'}`);
      
      if (resource.user) {
        console.log(`  关联用户信息:`);
        console.log(`    用户ID: ${resource.user.id}`);
        console.log(`    用户名: ${resource.user.username}`);
        console.log(`    昵称: ${resource.user.userProfile?.nickname || '无'}`);
        console.log(`    头像: ${resource.user.userProfile?.avatar ? '有' : '无'}`);
        
        // 检查authorName是否与用户信息匹配
        const expectedAuthorName = resource.user.userProfile?.nickname || resource.user.username;
        if (resource.authorName !== expectedAuthorName) {
          console.log(`  ⚠️ 警告: authorName不匹配! 期望: "${expectedAuthorName}"`);
        }
      } else {
        console.log(`  ⚠️ 警告: userId存在但关联用户为空!`);
      }
      console.log('');
    });

    console.log(`总计: ${count} 个资源`);

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllResources();
