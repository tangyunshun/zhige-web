const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    // 查询所有用户及其用户资料
    const users = await prisma.user.findMany({
      include: {
        userProfile: true
      }
    });

    console.log('All users:');
    users.forEach(user => {
      console.log(`User ID: ${user.id}`);
      console.log(`Username: ${user.username}`);
      console.log(`Role: ${user.role}`);
      console.log(`Has profile: ${user.userProfile ? 'Yes' : 'No'}`);
      if (user.userProfile) {
        console.log(`Avatar: ${user.userProfile.avatar}`);
        console.log(`Nickname: ${user.userProfile.nickname}`);
      }
      console.log('---');
    });

    // 检查资源表中的作者信息
    const resources = await prisma.resource.findMany({
      select: {
        id: true,
        title: true,
        authorName: true,
        userId: true
      }
    });

    console.log('\nResources with author info:');
    resources.forEach(resource => {
      console.log(`Resource: ${resource.title}`);
      console.log(`Author Name: ${resource.authorName}`);
      console.log(`User ID: ${resource.userId}`);
      console.log('---');
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();