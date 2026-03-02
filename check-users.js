// 检查用户数据
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('查询用户数据...');
  
  // 查询所有用户
  const users = await prisma.user.findMany({
    include: {
      userProfile: true,
    },
  });
  
  console.log('用户数据:');
  users.forEach(user => {
    console.log(`ID: ${user.id}, 用户名: ${user.username}, 角色: ${user.role}`);
    if (user.userProfile) {
      console.log(`  昵称: ${user.userProfile.nickname}`);
      console.log(`  头像: ${user.userProfile.avatar}`);
    }
  });
  
  // 查询资源数据
  const resources = await prisma.resource.findMany({
    select: {
      id: true,
      title: true,
      fileType: true,
      authorName: true,
      userId: true,
    },
    take: 10,
  });
  
  console.log('\n资源数据:');
  resources.forEach(resource => {
    console.log(`ID: ${resource.id}, 标题: ${resource.title}, 文件类型: ${resource.fileType}`);
    console.log(`  作者名称: ${resource.authorName}, 用户ID: ${resource.userId}`);
  });
  
  console.log('查询完成！');
}

main()
  .catch((e) => {
    console.error('查询失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });