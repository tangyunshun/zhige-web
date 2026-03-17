// 测试用户角色表的脚本
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testUserRole() {
  console.log('测试用户角色表...');
  
  try {
    // 测试角色配置表
    const roles = await prisma.roleConfig.findMany();
    console.log('角色配置:', roles);
    
    // 测试用户角色表
    const userRoles = await prisma.userRole.findMany();
    console.log('用户角色关联:', userRoles);
    
    // 尝试手动插入用户角色关联
    try {
      const newUserRole = await prisma.userRole.create({
        data: {
          userId: 'user1',
          roleId: 'super_admin',
          createdAt: new Date()
        }
      });
      console.log('手动插入用户角色成功:', newUserRole);
    } catch (error) {
      console.error('手动插入用户角色失败:', error);
    }
    
    // 再次查询用户角色
    const updatedUserRoles = await prisma.userRole.findMany();
    console.log('更新后的用户角色关联:', updatedUserRoles);
    
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testUserRole();
