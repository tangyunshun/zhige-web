const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUser() {
  const userId = '90d9cfcd-aa69-4ba2-97b1-97dbfb164d0c';
  
  console.log('查找用户:', userId);
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, username: true, role: true }
  });
  
  console.log('查询结果:', user);
  
  // 查找所有管理员用户
  const adminUsers = await prisma.user.findMany({
    where: {
      role: { in: ['admin', 'super_admin', 'super-admin'] }
    },
    select: { id: true, username: true, role: true }
  });
  
  console.log('\n所有管理员用户:');
  adminUsers.forEach(u => {
    console.log(`  - ${u.username} (${u.role}): ${u.id}`);
  });
  
  await prisma.$disconnect();
}

checkUser().catch(console.error);
