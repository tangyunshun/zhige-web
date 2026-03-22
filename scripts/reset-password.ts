import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function resetPassword() {
  try {
    const username = 'userone';
    const newPassword = 'userone';
    
    const user = await prisma.user.findUnique({
      where: { username }
    });
    
    if (!user) {
      console.log(`用户 ${username} 不存在`);
      return;
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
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
