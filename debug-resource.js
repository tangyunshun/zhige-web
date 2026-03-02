const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debug() {
  try {
    // 1. 查询所有资源
    console.log('=== 所有资源 ===');
    const resources = await prisma.resource.findMany({
      select: {
        id: true,
        title: true,
        userId: true,
        authorName: true,
      },
      take: 10,
    });
    console.log(resources);

    // 2. 查询所有用户
    console.log('\n=== 所有用户 ===');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        userProfile: {
          select: {
            nickname: true,
            avatar: true,
          },
        },
      },
      take: 10,
    });
    console.log(users);

    // 3. 统计每个用户的资源数
    console.log('\n=== 用户资源数统计 ===');
    for (const user of users) {
      const count = await prisma.resource.count({
        where: {
          userId: user.id,
        },
      });
      console.log(`用户 ${user.username} (${user.id}): ${count} 个资源`);
    }

    // 4. 通过 authorName 统计
    console.log('\n=== 通过 authorName 统计 ===');
    const authorNames = [...new Set(resources.map(r => r.authorName))];
    for (const name of authorNames) {
      const count = await prisma.resource.count({
        where: {
          authorName: name,
        },
      });
      console.log(`作者 ${name}: ${count} 个资源`);
    }

  } catch (error) {
    console.error('错误:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debug();
