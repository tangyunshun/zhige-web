const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUserRole() {
  try {
    // 1. 查找 userone 用户
    const user = await prisma.user.findUnique({
      where: {
        username: 'userone'
      }
    });

    if (!user) {
      console.log('用户 userone 不存在');
      return;
    }

    console.log('用户基本信息:');
    console.log('  ID:', user.id);
    console.log('  用户名:', user.username);
    console.log('  状态:', user.status);
    console.log('  创建时间:', user.createdAt);

    // 2. 查找用户的角色
    const userRoles = await prisma.userRole.findMany({
      where: {
        userId: user.id
      },
      include: {
        role: true
      }
    });

    if (userRoles.length === 0) {
      console.log('\n用户 userone 没有分配任何角色');
      return;
    }

    console.log('\n用户角色:');
    userRoles.forEach((userRole, index) => {
      console.log(`  ${index + 1}. 角色ID: ${userRole.role.roleId}`);
      console.log(`     角色名称: ${userRole.role.name}`);
      console.log(`     角色描述: ${userRole.role.description || '无'}`);
      console.log(`     是否激活: ${userRole.role.isActive ? '是' : '否'}`);
    });

  } catch (error) {
    console.error('查询用户角色失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserRole();
