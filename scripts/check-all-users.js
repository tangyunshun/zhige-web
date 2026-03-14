const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

async function checkAllUsers() {
  try {
    // 查询所有用户
    const users = await db.user.findMany({
      include: {
        userProfile: true,
        userRoles: {
          include: {
            role: true
          }
        }
      }
    });
    
    console.log('用户总数:', users.length);
    console.log('\n用户详细信息:');
    users.forEach(user => {
      console.log(`\n=== 用户 ${user.id} ===`);
      console.log(`用户名: ${user.username}`);
      console.log(`角色字段: ${user.role}`);
      console.log(`状态: ${user.status}`);
      console.log(`创建时间: ${user.createdAt}`);
      
      if (user.userProfile) {
        console.log(`昵称: ${user.userProfile.nickname || '未设置'}`);
        console.log(`头像: ${user.userProfile.avatar || '未设置'}`);
      }
      
      if (user.userRoles && user.userRoles.length > 0) {
        console.log(`关联角色:`);
        user.userRoles.forEach(ur => {
          console.log(`  - ${ur.role.roleId}: ${ur.role.name}`);
        });
      }
    });

    // 查询所有角色
    const roles = await db.roleConfig.findMany();
    console.log('\n\n=== 所有角色 ===');
    roles.forEach(role => {
      console.log(`- ${role.roleId}: ${role.name} (${role.isActive ? '启用' : '禁用'})`);
    });

    // 查询所有权限
    const permissions = await db.permission.findMany();
    console.log('\n\n=== 权限统计 ===');
    console.log(`总权限数: ${permissions.length}`);
    const modules = [...new Set(permissions.map(p => p.module))];
    console.log(`模块数: ${modules.length}`);
    console.log(`模块列表: ${modules.join(', ')}`);

  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    await db.$disconnect();
  }
}

checkAllUsers();