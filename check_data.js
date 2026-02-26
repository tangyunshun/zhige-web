const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkData() {
  try {
    console.log('检查数据库中的数据...');
    
    const resourceCount = await prisma.resource.count();
    const postCount = await prisma.post.count();
    const userCount = await prisma.user.count();
    
    console.log('资源数量:', resourceCount);
    console.log('帖子数量:', postCount);
    console.log('用户数量:', userCount);
    
    if (resourceCount > 0 || postCount > 0) {
      console.log('\n发现数据，正在删除...');
      
      // 删除所有数据
      await prisma.$transaction(async (tx) => {
        await tx.purchase.deleteMany({});
        await tx.favorite.deleteMany({});
        await tx.downloadRecord.deleteMany({});
        await tx.post.deleteMany({});
        await tx.resource.deleteMany({});
        await tx.userProfile.deleteMany({});
        await tx.user.deleteMany({});
      });
      
      console.log('\n数据已删除！');
      
      // 再次检查
      const newResourceCount = await prisma.resource.count();
      const newPostCount = await prisma.post.count();
      const newUserCount = await prisma.user.count();
      
      console.log('\n删除后的数据数量:');
      console.log('资源数量:', newResourceCount);
      console.log('帖子数量:', newPostCount);
      console.log('用户数量:', newUserCount);
    } else {
      console.log('\n数据库中没有数据！');
    }
    
  } catch (error) {
    console.error('检查数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();
