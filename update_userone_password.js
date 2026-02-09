const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('正在更新 userone 用户密码...');
  
  try {
    // 更新 userone 用户密码
    const updatedUser = await prisma.user.update({
      where: { username: 'userone' },
      data: {
        password: await bcrypt.hash('userone', 10)
      }
    });
    
    console.log('✅ 密码更新成功:', updatedUser.username);
    console.log('用户ID:', updatedUser.id);
    
    // 验证更新后的密码
    const user = await prisma.user.findUnique({
      where: { username: 'userone' }
    });
    
    const isPasswordValid = await bcrypt.compare('userone', user.password);
    console.log('密码验证结果:', isPasswordValid);
    console.log('密码是否加密:', user.password.startsWith('$2a$') || user.password.startsWith('$2b$'));
    
  } catch (error) {
    console.error('❌ 更新密码失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
