import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkVipStats() {
  try {
    console.log("\n=== 检查 VIP 统计数据 ===\n");

    // 查询当前有效的 VIP 会员数
    const currentVipCount = await prisma.vipMembership.count({
      where: {
        status: { not: "cancelled" },
        endDate: { gte: new Date() },
      },
    });

    console.log("当前有效的 VIP 会员数:", currentVipCount);

    // 查询所有有效的 VIP 会员详情
    const vipMembers = await prisma.vipMembership.findMany({
      where: {
        status: { not: "cancelled" },
        endDate: { gte: new Date() },
      },
      include: {
        user: {
          select: {
            username: true,
            role: true,
          },
        },
        level: {
          select: {
            level: true,
          },
        },
      },
    });

    console.log("\nVIP 会员详情:");
    vipMembers.forEach((vip, index) => {
      console.log(
        `${index + 1}. ${vip.user.username} - 角色：${vip.user.role} - VIP 等级：${vip.level?.level} - 状态：${vip.status} - 到期：${vip.endDate.toLocaleDateString()}`,
      );
    });

    // 查询总用户数
    const totalUsers = await prisma.user.count();
    console.log("\n总用户数:", totalUsers);

    // 查询各角色用户数
    const roleStats = await prisma.user.groupBy({
      by: ["role"],
      _count: true,
    });

    console.log("\n角色分布:");
    roleStats.forEach((stat) => {
      console.log(`${stat.role}: ${stat._count} 人`);
    });
  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkVipStats();
