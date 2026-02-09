const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('正在创建测试用户...');
  
  try {
    // 创建管理员用户
    const adminUser = await prisma.user.create({
      data: {
        username: 'admin',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin',
        profile: {
          create: {
            nickname: '系统管理员',
            industry: '互联网/AI',
            position: '系统管理员',
            tags: '管理,技术',
            gender: 1,
            level: 5,
            experience: 1000
          }
        }
      },
      include: { profile: true }
    });
    
    console.log('✅ 管理员用户创建成功:', adminUser.username);
    
    // 创建普通用户
    const normalUser = await prisma.user.create({
      data: {
        username: 'user1',
        password: await bcrypt.hash('password123', 10),
        role: 'user',
        profile: {
          create: {
            nickname: '测试用户',
            industry: '互联网/AI',
            position: '产品经理',
            tags: '爱学习',
            gender: 0,
            level: 2,
            experience: 300
          }
        }
      },
      include: { profile: true }
    });
    
    console.log('✅ 普通用户创建成功:', normalUser.username);
    
    console.log('\n测试用户创建完成！');
    console.log('\n可用的测试账号:');
    console.log('- 管理员: admin / admin123');
    console.log('- 普通用户: user1 / password123');
    
  } catch (error) {
    console.error('❌ 创建用户失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
