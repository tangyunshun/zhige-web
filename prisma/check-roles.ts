import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  const users = await db.user.findMany({
    select: {
      id: true,
      username: true,
      role: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  });

  console.log('\n=== 所有用户角色分布 ===');
  const roleCount: Record<string, number> = {};
  users.forEach((user) => {
    const role = user.role || 'user';
    roleCount[role] = (roleCount[role] || 0) + 1;
    console.log(`${user.username.padEnd(20)} | 角色：${role.padEnd(15)} | 注册时间：${user.createdAt.toISOString().split('T')[0]}`);
  });

  console.log('\n=== 角色统计 ===');
  Object.entries(roleCount).forEach(([role, count]) => {
    console.log(`${role.padEnd(15)}: ${count}人`);
  });

  console.log(`\n总用户数：${users.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
