const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testUserOneLogin() {
  try {
    // 1. 查找userone用户
    const user = await prisma.user.findUnique({
      where: { username: 'userone' },
      include: { profile: true }
    });
    
    if (!user) {
      console.log('Userone用户不存在');
      return;
    }
    
    console.log('登录前 - Userone用户信息:');
    console.log('角色:', user.role);
    console.log('等级:', user.profile?.level);
    console.log('经验值:', user.profile?.experience);
    
    // 2. 模拟登录逻辑 - 检查角色并更新等级
    if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' || user.role === 'admin' || user.role === 'superadmin' || user.role === 'super_admin') {
      console.log('\n检测到管理员或超级管理员角色，更新等级...');
      // 更新用户等级为最高等级
      await prisma.userProfile.update({
        where: { userId: user.id },
        data: {
          level: 5, // 最高等级
          experience: 1000
        }
      });
      
      // 3. 重新查询用户信息
      const updatedUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: { profile: true }
      });
      
      console.log('\n登录后 - Userone用户信息:');
      console.log('角色:', updatedUser.role);
      console.log('等级:', updatedUser.profile?.level);
      console.log('经验值:', updatedUser.profile?.experience);
      
      if (updatedUser.profile?.level === 5) {
        console.log('\n✅ 测试成功: 等级已更新为5级');
      } else {
        console.log('\n❌ 测试失败: 等级未更新');
      }
    } else {
      console.log('\n用户角色不是管理员或超级管理员，无需更新等级');
    }
    
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testUserOneLogin();
