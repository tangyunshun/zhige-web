const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUserRoles() {
  try {
    // 查找 test-02 用户
    const user = await prisma.user.findUnique({
      where: { username: 'test-02' },
      include: {
        userRoles: {
          select: {
            roleId: true,
          },
        },
      },
    });

    console.log('User:', user);
    console.log('User roles:', user?.userRoles);

    // 查找所有用户角色
    const allUserRoles = await prisma.userRole.findMany({
      where: {
        userId: user?.id,
      },
    });

    console.log('All user roles:', allUserRoles);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserRoles();