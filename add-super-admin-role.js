const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    // 检查当前角色
    console.log('Current roles in database:');
    const roles = await prisma.roleConfig.findMany();
    console.log(roles);

    // 检查是否存在super_admin角色
    const superAdminRole = await prisma.roleConfig.findUnique({
      where: { roleId: 'super_admin' }
    });

    if (!superAdminRole) {
      // 创建super_admin角色
      console.log('Creating super_admin role...');
      await prisma.roleConfig.create({
        data: {
          roleId: 'super_admin',
          name: '超级管理员',
          description: '系统超级管理员',
          isActive: true
        }
      });
      console.log('super_admin role created successfully.');
    }

    // 查找userone用户
    console.log('Finding userone user...');
    const userone = await prisma.user.findUnique({
      where: { username: 'userone' }
    });

    if (userone) {
      console.log('Found userone:', userone.username);

      // 检查userone是否已经有super_admin角色
      const existingRole = await prisma.userRole.findFirst({
        where: {
          userId: userone.id,
          roleId: 'super_admin'
        }
      });

      if (!existingRole) {
        // 给userone添加super_admin角色
        console.log('Adding super_admin role to userone...');
        await prisma.userRole.create({
          data: {
            userId: userone.id,
            roleId: 'super_admin'
          }
        });
        console.log('super_admin role added to userone successfully.');
      } else {
        console.log('userone already has super_admin role.');
      }

      // 移除userone的admin角色（如果存在）
      const adminRole = await prisma.userRole.findFirst({
        where: {
          userId: userone.id,
          roleId: 'admin'
        }
      });

      if (adminRole) {
        console.log('Removing admin role from userone...');
        await prisma.userRole.delete({
          where: {
            id: adminRole.id
          }
        });
        console.log('admin role removed from userone successfully.');
      }

      // 检查最终结果
      console.log('\nFinal roles for userone:');
      const updatedUserone = await prisma.user.findUnique({
        where: { username: 'userone' },
        include: { userRoles: { include: { role: true } } }
      });
      console.log('Roles:', updatedUserone.userRoles.map(ur => ur.roleId));
    } else {
      console.log('userone user not found.');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
