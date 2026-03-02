const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    // 查询所有资源及其文件 URL
    const resources = await prisma.resource.findMany({
      select: {
        id: true,
        title: true,
        authorName: true,
        fileUrl: true,
        fileType: true,
        fileSize: true
      }
    });

    console.log('Resources with file URLs:');
    resources.forEach(resource => {
      console.log(`ID: ${resource.id}`);
      console.log(`Title: ${resource.title}`);
      console.log(`Author: ${resource.authorName}`);
      console.log(`File URL: ${resource.fileUrl}`);
      console.log(`File Type: ${resource.fileType}`);
      console.log(`File Size: ${resource.fileSize}`);
      console.log('---');
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();