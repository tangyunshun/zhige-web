const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const defaultRoles = [
  {
    roleId: 'super_admin',
    name: '超级管理员',
    description: '系统最高权限管理员，拥有所有权限',
    color: 'from-red-500 to-orange-500',
    icon: 'Crown',
    isActive: true,
  },
  {
    roleId: 'admin',
    name: '管理员',
    description: '系统管理员，拥有大部分管理权限',
    color: 'from-blue-500 to-indigo-500',
    icon: 'Shield',
    isActive: true,
  },
  {
    roleId: 'user',
    name: '普通用户',
    description: '平台普通用户，拥有基本访问权限',
    color: 'from-green-500 to-emerald-500',
    icon: 'User',
    isActive: true,
  },
  {
    roleId: 'creator',
    name: '创作者',
    description: '内容创作者，可以发布和管理内容',
    color: 'from-purple-500 to-pink-500',
    icon: 'PenTool',
    isActive: true,
  },
  {
    roleId: 'vip',
    name: 'VIP用户',
    description: 'VIP会员用户，享受专属特权',
    color: 'from-amber-500 to-yellow-500',
    icon: 'Star',
    isActive: true,
  },
];

async function seedRoles() {
  try {
    console.log('开始初始化角色配置数据...\n');

    const existingRoles = await prisma.roleConfig.count();
    
    for (const role of defaultRoles) {
      const existing = await prisma.roleConfig.findUnique({
        where: { roleId: role.roleId },
      });
      
      if (!existing) {
        await prisma.roleConfig.create({
          data: role,
        });
        console.log(`✓ 创建角色: ${role.name} (${role.roleId})`);
      } else {
        console.log(`  角色已存在: ${role.name} (${role.roleId})`);
      }
    }

    const totalRoles = await prisma.roleConfig.count();
    console.log(`\n角色配置初始化完成，共 ${totalRoles} 个角色`);
  } catch (error) {
    console.error('初始化角色配置失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedRoles();
