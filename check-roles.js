const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    // 检查当前角色
    console.log('Current roles in database:');
    const roles = await prisma.roleConfig.findMany();
    console.log(roles);

    // 检查userone的角色
    console.log('\nuserone\'s current roles:');
    const userone = await prisma.user.findUnique({
      where: { username: 'userone' },
      include: { userRoles: { include: { role: true } } }
    });
    
    if (userone) {
      console.log('User:', userone.username);
      console.log('Roles:', userone.userRoles.map(ur => ur.roleId));
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
