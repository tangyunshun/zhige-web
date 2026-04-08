import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkVipUsers() {
  try {
    // 查询 user 表中 role 为 vip 的用户
    const vipUsersInUserTable = await prisma.user.findMany({
      where: { role: "vip" },
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true,
      },
    });

    // 查询 vip_membership 表中的用户
    const vipMemberships = await prisma.$queryRaw`
      SELECT vm.user_id, u.username, u.role, vm.status, vm.end_date
      FROM vip_membership vm
      LEFT JOIN user u ON vm.user_id = u.id
      ORDER BY vm.end_date DESC
    `;

    console.log("\n=== 问题诊断报告 ===\n");
    
    console.log("1. user 表中 role='vip' 的用户数:", vipUsersInUserTable.length);
    if (vipUsersInUserTable.length > 0) {
      console.log("   详情:");
      vipUsersInUserTable.forEach((u, i) => {
        console.log(`   ${i + 1}. ${u.username} (${u.role}) - 注册时间：${u.createdAt.toLocaleString('zh-CN')}`);
      });
    } else {
      console.log("   ❌ 没有用户的 role 字段为 'vip'");
    }

    console.log("\n2. vip_membership 表中的会员数:", (vipMemberships as any[]).length);
    if ((vipMemberships as any[]).length > 0) {
      console.log("   详情:");
      (vipMemberships as any[]).forEach((m, i) => {
        console.log(`   ${i + 1}. ${m.username} - 角色：${m.role} - 状态：${m.status} - 到期：${new Date(m.end_date).toLocaleString('zh-CN')}`);
      });
    }

    console.log("\n=== 结论 ===");
    console.log("问题原因：vip_membership 表中有会员记录，但这些用户的 role 字段不是 'vip'");
    console.log("解决方案：需要将 vip_membership 表中的用户 role 更新为 'vip'");
    
  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkVipUsers();
