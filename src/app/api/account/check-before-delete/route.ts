import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    // 获取当前用户ID
    const cookieStore = await cookies();
    const userId = cookieStore.get("zhige_token")?.value;

    console.log("检查账号状态 - userId:", userId);

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    try {
      // 检查用户的各种数据
      const [
        postsCount,
        resourcesCount,
      ] = await Promise.all([
        // 1. 检查是否有帖子
        db.post.count({
          where: { userId: userId },
        }),
        // 2. 检查是否有资源
        db.resource.count({
          where: { userId: userId },
        }),
      ]);

      console.log("检查账号状态 - postsCount:", postsCount, "resourcesCount:", resourcesCount);

      // 获取用户资产记录
      const assetRecords = await db.assetRecord.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50,
      });

      console.log("检查账号状态 - assetRecords:", assetRecords);

      // 计算现金余额（只计算现金相关的记录）
      // 根据 assetType 判断：现金/余额相关的类型
      let balance = 0;
      let hasRechargeRecords = false;
      
      for (const record of assetRecords) {
        // 检查是否是现金/余额类型（不是积分）
        const isCashType = record.assetType === "cash" || 
                          record.assetType === "balance" || 
                          record.assetType === "money" ||
                          record.assetType === "coin";
        
        // 检查是否是充值记录
        if (record.tradeType === "recharge" || record.actionName.includes("充值")) {
          hasRechargeRecords = true;
        }
        
        if (isCashType) {
          // 尝试解析金额
          const amount = parseFloat(record.amountDisplay);
          if (!isNaN(amount)) {
            // 根据交易类型判断加减
            if (record.tradeType === "recharge" || 
                record.tradeType === "income" || 
                record.tradeType === "refund") {
              balance += amount;
            } else if (record.tradeType === "purchase" || 
                       record.tradeType === "withdraw" || 
                       record.tradeType === "expense") {
              balance -= amount;
            }
          }
        }
      }

      // 获取用户积分
      const userProfile = await db.userProfile.findUnique({
        where: { userId },
        select: { experience: true },
      });

      const points = userProfile?.experience || 0;

      console.log("检查账号状态 - balance:", balance, "points:", points, "hasRechargeRecords:", hasRechargeRecords);

      // 判断是否可以注销
      const hasPosts = postsCount > 0;
      const hasResources = resourcesCount > 0;
      // 只检查现金余额，积分不阻止注销
      const hasBalance = balance > 0;
      const hasPoints = points > 0;

      const canDelete = !hasPosts && !hasResources && !hasBalance;

      // 构建提示信息
      const messages = [];
      if (hasPosts) messages.push(`还有 ${postsCount} 个帖子未删除`);
      if (hasResources) messages.push(`还有 ${resourcesCount} 个资源未删除`);
      if (hasBalance) messages.push(`账户还有 ${balance.toFixed(2)} 元余额未提现`);

      return NextResponse.json({
        success: true,
        canDelete,
        hasPosts,
        hasResources,
        hasBalance,
        hasPoints,
        points,
        hasRechargeRecords,
        pendingAmount: balance,
        message: canDelete 
          ? "账号符合注销条件" 
          : `无法注销：${messages.join("、")}`,
      });
    } catch (dbError) {
      console.error("数据库查询失败:", dbError);
      return NextResponse.json(
        { success: false, message: "数据库查询失败: " + (dbError as Error).message },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("检查账号状态失败:", error);
    return NextResponse.json(
      { success: false, message: "检查账号状态失败: " + (error as Error).message },
      { status: 500 }
    );
  }
}
