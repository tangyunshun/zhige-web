const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('正在删除数据库中的所有数据...');
  
  try {
    // 开始事务
    await prisma.$transaction(async (tx) => {
      console.log('\n1. 删除购买记录 (Purchase)...');
      const deletedPurchases = await tx.purchase.deleteMany({});
      console.log(`删除了 ${deletedPurchases.count} 条购买记录`);
      
      console.log('\n2. 删除收藏记录 (Favorite)...');
      const deletedFavorites = await tx.favorite.deleteMany({});
      console.log(`删除了 ${deletedFavorites.count} 条收藏记录`);
      
      console.log('\n3. 删除下载记录 (DownloadRecord)...');
      const deletedDownloads = await tx.downloadRecord.deleteMany({});
      console.log(`删除了 ${deletedDownloads.count} 条下载记录`);
      
      console.log('\n4. 删除帖子 (Post)...');
      const deletedPosts = await tx.post.deleteMany({});
      console.log(`删除了 ${deletedPosts.count} 个帖子`);
      
      console.log('\n5. 删除资源 (Resource)...');
      const deletedResources = await tx.resource.deleteMany({});
      console.log(`删除了 ${deletedResources.count} 个资源`);
      
      console.log('\n6. 删除用户资料 (UserProfile)...');
      const deletedProfiles = await tx.userProfile.deleteMany({});
      console.log(`删除了 ${deletedProfiles.count} 个用户资料`);
      
      console.log('\n7. 删除用户 (User)...');
      const deletedUsers = await tx.user.deleteMany({});
      console.log(`删除了 ${deletedUsers.count} 个用户`);
    });
    
    console.log('\n✅ 所有数据已成功删除！');
    console.log('\n验证删除结果：');
    
    // 验证删除结果
    const userCount = await prisma.user.count();
    const profileCount = await prisma.userProfile.count();
    const postCount = await prisma.post.count();
    const resourceCount = await prisma.resource.count();
    const purchaseCount = await prisma.purchase.count();
    const favoriteCount = await prisma.favorite.count();
    const downloadCount = await prisma.downloadRecord.count();
    
    console.log(`- 用户数: ${userCount}`);
    console.log(`- 用户资料数: ${profileCount}`);
    console.log(`- 帖子数: ${postCount}`);
    console.log(`- 资源数: ${resourceCount}`);
    console.log(`- 购买记录数: ${purchaseCount}`);
    console.log(`- 收藏记录数: ${favoriteCount}`);
    console.log(`- 下载记录数: ${downloadCount}`);
    
    if (userCount === 0 && profileCount === 0 && postCount === 0 && resourceCount === 0 && 
        purchaseCount === 0 && favoriteCount === 0 && downloadCount === 0) {
      console.log('\n🎉 验证成功：所有数据已被清除！');
    } else {
      console.log('\n⚠️  验证失败：仍有部分数据存在！');
    }
    
  } catch (error) {
    console.error('\n❌ 删除数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
