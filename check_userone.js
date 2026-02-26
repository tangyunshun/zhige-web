const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserOne() {
  try {
    // 查询userone用户
    const user = await prisma.user.findUnique({
      where: { username: 'userone' },
      include: { profile: true }
    });
    
    if (user) {
      console.log('Userone用户信息:');
      console.log('ID:', user.id);
      console.log('用户名:', user.username);
      console.log('角色:', user.role);
      console.log('等级:', user.profile?.level);
      console.log('经验值:', user.profile?.experience);
    } else {
      console.log('Userone用户不存在');
    }
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserOne();
