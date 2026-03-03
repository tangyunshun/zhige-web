const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixAuthorNames() {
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

    const correctNickname = adminUser.userProfile?.nickname || adminUser.username;
    console.log('正确的昵称:', correctNickname);

    // 查找所有authorName不正确的资源
    const resources = await prisma.resource.findMany({
      where: {
        userId: adminUser.id,
        NOT: {
          authorName: correctNickname
        }
      }
    });

    console.log(`\n需要修复的资源数量: ${resources.length}`);
    console.log('需要修复的资源列表:');
    resources.forEach(r => {
      console.log(`  ID: ${r.id} | 当前authorName: "${r.authorName}"`);
    });

    // 批量更新
    if (resources.length > 0) {
      const updateResult = await prisma.resource.updateMany({
        where: {
          userId: adminUser.id,
          NOT: {
            authorName: correctNickname
          }
        },
        data: {
          authorName: correctNickname
        }
      });

      console.log(`\n✅ 成功修复 ${updateResult.count} 个资源的authorName`);
    }

    // 验证修复结果
    const allResources = await prisma.resource.findMany({
      where: {
        userId: adminUser.id
      },
      orderBy: { id: 'asc' }
    });

    console.log('\n=== 修复后的资源列表 ===');
    allResources.forEach(r => {
      console.log(`ID: ${r.id} | authorName: "${r.authorName}"`);
    });

  } catch (error) {
    console.error('修复失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixAuthorNames();
