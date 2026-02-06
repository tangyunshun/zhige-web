"use server";

import { db } from "@/lib/db"; // 改成这样
import { revalidatePath } from "next/cache";

// 这是一个服务器端 Action，前端可以直接调用
export async function rechargeUserBalance(userId: string, amount: number) {
  // 模拟生成一个订单号
  const orderNo = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  try {
    // 1. 先创建一个"待支付"订单
    // 这一步不需要事务，因为还没动钱
    await db.order.create({
      data: {
        orderNo,
        amount: amount,

        status: 'PENDING',
        userId: userId,
      }
    });

    // ...这里省略对接支付宝/微信支付的过程...
    // 假设支付成功了，现在要入账：

    // 【解决方案3：核心事务】
    // 开启事务：以下操作要么全成功，要么全失败回滚
    const result = await db.$transaction(async (tx) => {
      
      // A. 再次确认订单状态 (防并发)
      const order = await tx.order.findUnique({ where: { orderNo } });
      if (!order || order.status === 'PAID') {
        throw new Error("订单无效或已处理");
      }

      // B. 更新订单为已支付
      const updatedOrder = await tx.order.update({
        where: { orderNo },
        data: { status: 'PAID' },
      });

      // C. 给用户加余额 (原子递增)
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          balance: {
            increment: amount, // 原地 + amount，不用担心覆盖
          },
        },
      });

      return { orderId: updatedOrder.id, newBalance: updatedUser.balance };
    });

    // 成功后刷新界面
    revalidatePath("/dashboard"); // 假设你在仪表盘页
    return { success: true, data: result };

  } catch (error) {
    console.error("充值失败:", error);
    // 数据库会自动回滚，钱不会丢
    return { success: false, message: "交易处理失败" };
  }
}