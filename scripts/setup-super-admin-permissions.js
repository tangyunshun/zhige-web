// 为超级管理员配置所有权限的脚本
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function setupSuperAdminPermissions() {
  try {
    console.log('开始为超级管理员配置所有权限...');
    
    // 获取所有权限
    const permissions = await prisma.permission.findMany();
    
    console.log(`找到 ${permissions.length} 个权限`);
    
    // 为每个权限添加超级管理员角色
    for (const permission of permissions) {
      const currentRoles = JSON.parse(permission.roles);
      
      // 检查是否已经包含超级管理员角色
      if (!currentRoles.includes('super_admin')) {
        const updatedRoles = [...currentRoles, 'super_admin'];
        
        await prisma.permission.update({
          where: { permissionId: permission.permissionId },
          data: {
            roles: JSON.stringify(updatedRoles)
          }
        });
        
        console.log(`已为权限 ${permission.permissionId} 添加超级管理员角色`);
      } else {
        console.log(`权限 ${permission.permissionId} 已包含超级管理员角色，跳过`);
      }
    }
    
    console.log('超级管理员权限配置完成！');
    
  } catch (error) {
    console.error('配置超级管理员权限时出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行脚本
setupSuperAdminPermissions();