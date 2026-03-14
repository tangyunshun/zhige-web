const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function setSuperAdmin() {
  try {
    // 1. 检查是否存在userone用户
    const user = await prisma.user.findUnique({
      where: {
        username: 'userone'
      }
    });

    if (!user) {
      console.log('用户 userone 不存在');
      return;
    }

    // 2. 检查是否存在超级管理员角色
    const superAdminRole = await prisma.roleConfig.findUnique({
      where: {
        roleId: 'super_admin'
      }
    });

    if (!superAdminRole) {
      // 如果不存在，创建超级管理员角色
      await prisma.roleConfig.create({
        data: {
          roleId: 'super_admin',
          name: '超级管理员',
          description: '拥有系统所有权限',
          isActive: true
        }
      });
      console.log('已创建超级管理员角色');
    }

    // 3. 检查用户是否已经是超级管理员
    const existingUserRole = await prisma.userRole.findFirst({
      where: {
        userId: user.id,
        roleId: 'super_admin'
      }
    });

    if (existingUserRole) {
      console.log('用户 userone 已经是超级管理员');
      return;
    }

    // 4. 将用户添加到超级管理员角色
    await prisma.userRole.create({
      data: {
        userId: user.id,
        roleId: 'super_admin'
      }
    });

    console.log('成功将用户 userone 设置为超级管理员');
  } catch (error) {
    console.error('设置超级管理员失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

setSuperAdmin();
