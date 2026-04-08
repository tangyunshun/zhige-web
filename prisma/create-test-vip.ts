import { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

async function createTestVipMember() {
  try {
    console.log("\n=== 创建测试 VIP 会员 ===\n");

    // 查找一个测试用户
    const testUser = await prisma.user.findFirst({
      where: {
        username: {
          startsWith: "test-",
        },
      },
      select: {
        id: true,
        username: true,
      },
    });

    if (!testUser) {
      console.log("❌ 未找到测试用户");
      return;
    }

    console.log(`找到测试用户：${testUser.username} (${testUser.id})`);

    // 检查是否已有 VIP 会员资格
    const existingVip = await prisma.vipMembership.findFirst({
      where: {
        userId: testUser.id,
        status: { not: "cancelled" },
      },
    });

    if (existingVip) {
      console.log("✅ 该用户已经是 VIP 会员");
      console.log("VIP 信息:", existingVip);
      return;
    }

    // 创建 VIP 会员记录
    const vipMembership = await prisma.vipMembership.create({
      data: {
        id: randomUUID(),
        userId: testUser.id,
        levelId: 3, // VIP 等级 ID
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 年后
        status: "active",
      },
    });

    console.log("\n✅ 成功创建 VIP 会员记录");
    console.log("VIP 信息:", vipMembership);

    // 验证：查询所有 VIP 会员
    const allVipMembers = await prisma.vipMembership.findMany({
      where: {
        status: { not: "cancelled" },
        endDate: { gte: new Date() },
      },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    console.log("\n当前有效的 VIP 会员数量:", allVipMembers.length);
    console.log("VIP 会员列表:");
    allVipMembers.forEach((vip, index) => {
      console.log(
        `${index + 1}. ${vip.user.username} - Lv.${vip.levelId} - ${vip.status}`,
      );
    });
  } catch (error) {
    console.error("创建失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestVipMember();
