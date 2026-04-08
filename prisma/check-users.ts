import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  // 查询所有用户
  const allUsers = await db.user.findMany({
    select: {
      id: true,
      username: true,
      role: true,
      status: true,
      createdAt: true,
      userProfile: {
        select: {
          nickname: true,
          level: true,
          points: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  console.log("\n=== 所有用户 ===");
  allUsers.forEach((user) => {
    console.log(
      `${user.username} (${user.userProfile?.nickname}) - 角色：${user.role} - 注册时间：${user.createdAt.toISOString().split("T")[0]}`,
    );
  });

  // 查询 1 月 1 日到 4 月 30 日之间的用户
  const startDate = new Date("2026-01-01");
  const endDate = new Date("2026-04-30");
  endDate.setHours(23, 59, 59, 999);

  const usersInRange = await db.user.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
    select: {
      id: true,
      username: true,
      role: true,
      status: true,
      createdAt: true,
      userProfile: {
        select: {
          nickname: true,
          level: true,
          points: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  console.log(`\n=== 1 月 1 日 - 4 月 30 日之间的用户 (共${usersInRange.length}个) ===`);
  usersInRange.forEach((user) => {
    console.log(
      `${user.username} (${user.userProfile?.nickname}) - 角色：${user.role} - 注册时间：${user.createdAt.toISOString().split("T")[0]}`,
    );
  });

  // 查询 VIP 会员
  const vipMemberships = await db.vipMembership.findMany({
    where: {
      status: { not: "cancelled" },
      endDate: { gte: new Date() },
    },
    select: {
      userId: true,
      level: {
        select: {
          level: true,
        },
      },
    },
  });

  const vipUserIds = vipMemberships.map((m) => m.userId);
  const vipUsers = usersInRange.filter((u) => vipUserIds.includes(u.id));

  console.log(`\n=== VIP 会员 (共${vipUsers.length}个) ===`);
  vipUsers.forEach((user) => {
    const membership = vipMemberships.find((m) => m.userId === user.id);
    console.log(
      `${user.username} (${user.userProfile?.nickname}) - VIP 等级：${membership?.level?.level || "未知"}`,
    );
  });

  // 统计角色分布
  const roleStats: Record<string, number> = {};
  usersInRange.forEach((user) => {
    const role = user.role || "user";
    roleStats[role] = (roleStats[role] || 0) + 1;
  });

  console.log("\n=== 角色分布 ===");
  Object.entries(roleStats).forEach(([role, count]) => {
    console.log(`${role}: ${count}`);
  });

  await db.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
