const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('正在检查 userone 用户...');
  
  try {
    // 查找 userone 用户
    const user = await prisma.user.findUnique({
      where: { username: 'userone' },
      include: { profile: true }
    });
    
    if (user) {
      console.log('✅ 找到用户:', user.username);
      console.log('用户ID:', user.id);
      console.log('用户角色:', user.role);
      console.log('密码是否加密:', user.password.startsWith('$2a$') || user.password.startsWith('$2b$'));
      console.log('个人资料:', user.profile);
      
      // 测试密码验证
      const isPasswordValid = await bcrypt.compare('userone', user.password);
      console.log('密码验证结果:', isPasswordValid);
    } else {
      console.log('❌ 未找到 userone 用户');
      
      // 查看所有用户
      const allUsers = await prisma.user.findMany({
        select: { username: true, role: true }
      });
      console.log('数据库中的所有用户:', allUsers);
    }
    
  } catch (error) {
    console.error('❌ 检查用户失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
