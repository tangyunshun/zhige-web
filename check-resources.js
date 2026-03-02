// 检查资源数据
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('查询资源数据...');
  
  const resources = await prisma.resource.findMany({
    select: {
      id: true,
      title: true,
      views: true,
      downloads: true,
    },
  });
  
  console.log('资源数据:');
  resources.forEach(resource => {
    console.log(`ID: ${resource.id}, 标题: ${resource.title}, 浏览: ${resource.views}, 下载: ${resource.downloads}`);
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