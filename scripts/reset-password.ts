const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function resetPassword() {
  try {
    const username = 'userone';
    const newPassword = 'userone';
    
    // 查找用户
    const user = await prisma.user.findUnique({
      where: { username }
    });
    
    if (!user) {
      console.log(`用户 ${username} 不存在`);
      return;
    }
    
    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // 更新密码
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });
    
    console.log(`用户 ${username} 的密码已重置为: ${newPassword}`);
  } catch (error) {
    console.error('重置密码失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetPassword();
