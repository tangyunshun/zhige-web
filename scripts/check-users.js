const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

async function checkUsers() {
  try {
    // 查询所有用户
    const users = await db.user.findMany();
    console.log('用户总数:', users.length);
    console.log('用户列表:');
    users.forEach(user => {
      console.log(`- ID: ${user.id}, 用户名: ${user.username}, 状态: ${user.status}`);
    });

    // 查询用户角色关联
    const userRoles = await db.userRole.findMany({
      include: {
        user: true,
        role: true
      }
    });
    console.log('\n用户角色关联总数:', userRoles.length);
    console.log('用户角色关联列表:');
    userRoles.forEach(ur => {
      console.log(`- 用户: ${ur.user.username}, 角色: ${ur.role.roleId}`);
    });

    // 查询角色
    const roles = await db.roleConfig.findMany();
    console.log('\n角色总数:', roles.length);
    console.log('角色列表:');
    roles.forEach(role => {
      console.log(`- 角色ID: ${role.roleId}, 角色名称: ${role.name}`);
    });

  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    await db.$disconnect();
  }
}

checkUsers();