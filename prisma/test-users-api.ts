async function testStats() {
  try {
    console.log("\n=== 测试用户统计 API ===\n");

    const response = await fetch("http://localhost:3001/api/admin/users?page=1&limit=20", {
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();
    console.log("API 响应状态:", response.status);
    console.log("是否成功:", result.success);
    
    if (result.success) {
      console.log("\n统计数据:");
      console.log(JSON.stringify(result.data.stats, null, 2));
      
      console.log("\n用户数量:", result.data.users.length);
      console.log("第一个用户的 VIP 状态:", result.data.users[0]?.isVip, "等级:", result.data.users[0]?.vipLevel);
      
      // 查找 VIP 用户
      const vipUsers = result.data.users.filter((u: any) => u.isVip);
      console.log("\nVIP 用户数量:", vipUsers.length);
      vipUsers.forEach((u: any, i: number) => {
        console.log(`${i + 1}. ${u.username} - VIP Lv.${u.vipLevel}`);
      });
    }
  } catch (error) {
    console.error("测试失败:", error);
  }
}

testStats();
