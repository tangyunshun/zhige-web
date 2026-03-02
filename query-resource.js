const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function queryResource() {
  try {
    const resource = await prisma.resource.findUnique({
      where: { id: 19 }
    });
    
    console.log('Resource data:', JSON.stringify(resource, null, 2));
    
    // 检查是否有 fileUrl 字段
    if (resource.fileUrl) {
      console.log('File URL:', resource.fileUrl);
    } else {
      console.log('No fileUrl found in database');
    }
    
    // 检查用户表中是否有 test-01 用户
    const user = await prisma.user.findFirst({
      where: { username: 'test-01' },
      include: { userProfile: true }
    });
    
    if (user) {
      console.log('User found:', JSON.stringify(user, null, 2));
      if (user.userProfile) {
        console.log('User avatar:', user.userProfile.avatar);
      }
    } else {
      console.log('User test-01 not found');
    }
    
  } catch (error) {
    console.error('Error querying resource:', error);
  } finally {
    await prisma.$disconnect();
  }
}

queryResource();