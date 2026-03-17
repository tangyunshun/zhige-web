// 检查数据库中的用户数据
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('开始检查数据库中的用户数据...');

    // 连接数据库
    await prisma.$connect();
    console.log('数据库连接成功');

    // 获取所有用户
    const users = await prisma.user.findMany({
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    console.log(`\n找到 ${users.length} 个用户:`);
    users.forEach((user, index) => {
      console.log(`\n用户 ${index + 1}:`);
      console.log(`ID: ${user.id}`);
      console.log(`用户名: ${user.username}`);
      console.log(`状态: ${user.status}`);
      console.log(`创建时间: ${user.createdAt}`);
      
      if (user.userRoles && user.userRoles.length > 0) {
        console.log('拥有的角色:');
        user.userRoles.forEach(ur => {
          console.log(`- ${ur.role.roleId}: ${ur.role.name}`);
        });
      } else {
        console.log('拥有的角色: 无');
      }
    });

    // 检查角色配置
    const roles = await prisma.roleConfig.findMany();
    console.log(`\n角色配置:`);
    roles.forEach(role => {
      console.log(`- ${role.roleId}: ${role.name}`);
    });

  } catch (error) {
    console.error('错误:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
