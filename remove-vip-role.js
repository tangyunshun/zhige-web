const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function removeVipRole() {
  try {
    // 查找 test-02 用户
    const user = await prisma.user.findUnique({
      where: { username: 'test-02' },
    });

    if (user) {
      console.log('User found:', user.id, user.username);
      
      // 移除用户的 VIP 角色
      const deleteResult = await prisma.userRole.deleteMany({
        where: {
          userId: user.id,
          roleId: 'vip',
        },
      });

      console.log('Remove VIP role result:', deleteResult);
      
      // 检查用户移除后的角色
      const updatedUserRoles = await prisma.userRole.findMany({
        where: {
          userId: user.id,
        },
      });

      console.log('User roles after removal:', updatedUserRoles);
    } else {
      console.log('User not found');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

removeVipRole();