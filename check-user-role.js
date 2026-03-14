const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserRole() {
  try {
    // 查找 userone 用户
    const user = await prisma.user.findFirst({
      where: {
        username: 'userone'
      },
      select: {
        id: true,
        username: true,
        role: true,
        userProfile: true
      }
    });

    if (user) {
      console.log('Userone 用户信息:');
      console.log('ID:', user.id);
      console.log('Username:', user.username);
      console.log('Role:', user.role);
      console.log('User Profile:', user.userProfile);
    } else {
      console.log('Userone 用户不存在');
    }
  } catch (error) {
    console.error('查询用户信息失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserRole();