import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function testVipQuery() {
  try {
    const now = new Date();
    console.log("当前时间:", now.toISOString());
    
    // 测试查询 1：直接查询所有
    const allMemberships = await prisma.vipMembership.findMany({
      select: {
        id: true,
        userId: true,
        status: true,
        endDate: true,
      },
    });
    
    console.log("\n所有会员:", allMemberships.length);
    allMemberships.forEach((m, i) => {
      console.log(`${i + 1}. userId=${m.userId}, status=${m.status}, endDate=${m.endDate?.toISOString()}`);
    });
    
    // 测试查询 2：使用当前查询条件
    const currentVipMembers = await prisma.vipMembership.count({
      where: {
        status: { not: "cancelled" },
        endDate: { gte: now },
      },
    });
    
    console.log("\n当前有效的 VIP 会员数:", currentVipMembers);
    
    // 测试查询 3：查看 endDate 字段类型
    const sample = await prisma.vipMembership.findFirst({
      select: { endDate: true },
    });
    console.log("\nendDate 字段类型:", typeof sample?.endDate, sample?.endDate);
    
  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testVipQuery();
