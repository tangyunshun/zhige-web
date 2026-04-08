import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  const roles = await db.roleConfig.findMany({
    select: {
      roleId: true,
      name: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  });

  console.log('\n=== 角色配置 ===');
  roles.forEach((role) => {
    console.log(`${role.roleId.padEnd(20)} | ${role.name.padEnd(15)} | 启用：${role.isActive} | 创建：${role.createdAt.toISOString().split('T')[0]}`);
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
