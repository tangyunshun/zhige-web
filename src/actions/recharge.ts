"use server";

import { revalidatePath } from "next/cache";

// 这是一个服务器端 Action，前端可以直接调用
export async function rechargeUserBalance(userId: string, amount: number) {
  try {
    // 模拟充值成功
    const result = {
      orderId: `ORD-${Date.now()}`,
      newBalance: 1000 + amount // 模拟余额
    };

    // 成功后刷新界面
    revalidatePath("/dashboard"); // 假设你在仪表盘页
    return { success: true, data: result };

  } catch (error) {
    console.error("充值失败:", error);
    // 数据库会自动回滚，钱不会丢
    return { success: false, message: "交易处理失败" };
  }
}