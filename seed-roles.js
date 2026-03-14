// 初始化角色数据脚本
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedRoles() {
  try {
    // 检查是否已有角色数据
    const existingRoles = await prisma.roleConfig.count();
    if (existingRoles > 0) {
      console.log('角色数据已存在，跳过初始化');
      return;
    }

    // 初始化系统预设角色
    const roles = [
      {
        roleId: 'super_admin',
        name: '超级管理员',
        description: '系统最高权限角色',
        permissions: JSON.stringify([
          'dashboard.overview',
          'user.list',
          'content.list',
          'finance.overview'
        ]),
        isActive: true
      },
      {
        roleId: 'admin',
        name: '管理员',
        description: '平台管理员角色',
        permissions: JSON.stringify([
          'dashboard.overview',
          'user.list',
          'content.list'
        ]),
        isActive: true
      },
      {
        roleId: 'creator',
        name: '创作者',
        description: '内容创作者角色',
        permissions: JSON.stringify([
          'dashboard.overview',
          'creator.manage'
        ]),
        isActive: true
      },
      {
        roleId: 'user',
        name: '普通用户',
        description: '普通用户角色',
        permissions: JSON.stringify([
          'dashboard.overview'
        ]),
        isActive: true
      }
    ];

    // 插入角色数据
    for (const role of roles) {
      await prisma.roleConfig.create({
        data: role
      });
      console.log(`已创建角色: ${role.name}`);
    }

    console.log('角色数据初始化完成');
  } catch (error) {
    console.error('初始化角色数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedRoles();