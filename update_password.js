const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('正在更新数据库中的用户密码...');
  
  try {
    // 1. 查找所有用户
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        password: true
      }
    });
    
    console.log(`\n找到 ${users.length} 个用户:`);
    users.forEach(user => {
      console.log(`- ${user.username}: ${user.password}`);
    });
    
    // 2. 更新每个用户的密码，使用 bcrypt 加密
    for (const user of users) {
      // 检查密码是否已经是加密格式（bcrypt 加密的密码通常以 $2a$ 开头）
      if (!user.password.startsWith('$2a$')) {
        console.log(`\n更新用户 ${user.username} 的密码...`);
        
        // 使用 bcrypt 加密密码
        const hashedPassword = await bcrypt.hash(user.password, 10);
        console.log(`原密码: ${user.password}`);
        console.log(`加密后: ${hashedPassword}`);
        
        // 更新数据库中的密码
        await prisma.user.update({
          where: { id: user.id },
          data: { password: hashedPassword }
        });
        
        console.log(`用户 ${user.username} 的密码更新成功！`);
      } else {
        console.log(`\n用户 ${user.username} 的密码已经是加密格式，跳过更新。`);
      }
    }
    
    console.log('\n所有用户密码更新完成！');
    console.log('现在可以使用原密码登录系统了。');
    
  } catch (error) {
    console.error('更新密码失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();