const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAllUsers() {
  try {
    // 查询所有用户
    const users = await prisma.user.findMany({
      include: { profile: true }
    });
    
    console.log('数据库中的用户:');
    users.forEach(user => {
      console.log(`ID: ${user.id}`);
      console.log(`用户名: ${user.username}`);
      console.log(`角色: ${user.role}`);
      console.log(`等级: ${user.profile?.level}`);
      console.log('---');
    });
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllUsers();
