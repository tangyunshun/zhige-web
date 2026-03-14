const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    // 检查role_config表中的角色数据
    console.log('Checking role_config table...');
    const roles = await prisma.roleConfig.findMany();
    console.log('Roles in database:', roles);

    // 如果没有admin角色，创建它
    const adminRole = await prisma.roleConfig.findUnique({
      where: { roleId: 'admin' }
    });

    if (!adminRole) {
      console.log('Creating admin role...');
      await prisma.roleConfig.create({
        data: {
          roleId: 'admin',
          name: '超级管理员',
          description: '系统超级管理员',
          isActive: true
        }
      });
      console.log('Admin role created successfully.');
    }

    // 查找userone用户
    console.log('Finding userone user...');
    const userone = await prisma.user.findUnique({
      where: { username: 'userone' }
    });

    if (userone) {
      console.log('Found userone:', userone.username);

      // 检查userone是否已经有admin角色
      const existingRole = await prisma.userRole.findFirst({
        where: {
          userId: userone.id,
          roleId: 'admin'
        }
      });

      if (!existingRole) {
        // 给userone添加admin角色
        console.log('Adding admin role to userone...');
        await prisma.userRole.create({
          data: {
            userId: userone.id,
            roleId: 'admin'
          }
        });
        console.log('Admin role added to userone successfully.');
      } else {
        console.log('userone already has admin role.');
      }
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
