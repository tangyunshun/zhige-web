const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('正在查询数据库中的用户信息...');
  
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        password: true,
        role: true
      }
    });
    
    console.log('\n查询结果:');
    console.log('===================================');
    
    if (users.length === 0) {
      console.log('数据库中没有用户信息');
    } else {
      users.forEach((user, index) => {
        console.log(`\n用户 ${index + 1}:`);
        console.log(`ID: ${user.id}`);
        console.log(`账号: ${user.username}`);
        console.log(`密码: ${user.password}`);
        console.log(`角色: ${user.role}`);
        console.log('-----------------------------------');
      });
    }
    
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();