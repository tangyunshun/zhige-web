import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkVipMembers() {
  try {
    // 直接使用 SQL 查询 vip_membership 表
    const vipMembers: any[] = await prisma.$queryRaw`
      SELECT 
        vm.id,
        vm.user_id,
        vm.level_id,
        vm.status,
        vm.start_date,
        vm.end_date,
        vm.auto_renew,
        vm.total_spent,
        vm.created_at,
        vm.updated_at,
        u.username,
        u.role,
        vl.name as level_name,
        vl.level as level_number
      FROM vip_membership vm
      LEFT JOIN user u ON vm.user_id = u.id
      LEFT JOIN vip_level vl ON vm.level_id = vl.id
      ORDER BY vm.end_date DESC
    `;

    console.log("\n=== VIP 会员数据查询结果 ===\n");
    console.log(`总记录数：${vipMembers.length}\n`);

    if (vipMembers.length === 0) {
      console.log("数据库中暂无 VIP 会员记录");
    } else {
      vipMembers.forEach((vip, index) => {
        console.log(`${index + 1}. VIP 会员信息:`);
        console.log(`   ID: ${vip.id}`);
        console.log(`   用户 ID: ${vip.user_id}`);
        console.log(`   用户名：${vip.username || "未知"}`);
        console.log(`   用户角色：${vip.role}`);
        console.log(`   VIP 等级：${vip.level_name} (Lv.${vip.level_number})`);
        console.log(`   开始时间：${new Date(vip.start_date).toLocaleString("zh-CN")}`);
        console.log(`   结束时间：${new Date(vip.end_date).toLocaleString("zh-CN")}`);
        console.log(`   自动续费：${vip.auto_renew ? "是" : "否"}`);
        console.log(`   状态：${vip.status}`);
        console.log(`   累计消费：¥${vip.total_spent}`);
        console.log(`   创建时间：${new Date(vip.created_at).toLocaleString("zh-CN")}`);
        console.log("");
      });

      // 统计信息
      const activeCount = vipMembers.filter((v) => v.status === "ACTIVE").length;
      const expiredCount = vipMembers.filter((v) => v.status === "EXPIRED").length;
      const autoRenewCount = vipMembers.filter((v) => v.auto_renew).length;

      console.log("=== 统计信息 ===");
      console.log(`有效 VIP 会员：${activeCount}人`);
      console.log(`已过期 VIP: ${expiredCount}人`);
      console.log(`开启自动续费：${autoRenewCount}人`);
    }
  } catch (error) {
    console.error("查询 VIP 会员失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkVipMembers();
