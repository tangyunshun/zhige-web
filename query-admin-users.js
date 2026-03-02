const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function queryAdminUsers() {
  try {
    // 查询所有管理员用户
    const adminUsers = await prisma.user.findMany({
      where: { role: 'admin' },
      include: { userProfile: true }
    });
    
    console.log('Admin users:', JSON.stringify(adminUsers, null, 2));
    
    // 检查是否有管理员用户
    if (adminUsers.length === 0) {
      console.log('No admin users found');
    } else {
      adminUsers.forEach(user => {
        console.log(`\nAdmin user: ${user.username}`);
        console.log(`Avatar: ${user.userProfile?.avatar || 'No avatar'}`);
      });
    }
    
  } catch (error) {
    console.error('Error querying admin users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

queryAdminUsers();