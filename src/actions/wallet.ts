"use server";

import { prisma } from "@/lib/prisma";

export async function getUserWalletDataAction(userId: string) {
  try {
    // 1. 获取用户的资产余额
    const profile = await prisma.userProfile.findUnique({
      where: { userId: userId },
      select: { points: true },
    });

    if (!profile) {
      return { success: false, message: "用户档案不存在" };
    }

    // 2. 获取用户的资产流水记录（按时间倒序）
    const records = await prisma.assetRecord.findMany({
      where: { userId: userId },
      orderBy: { createdAt: "desc" },
      take: 50, // 首屏先拉取最近 50 条
    });

    // 序列化记录数据
    const serializedRecords = records.map((record) => ({
      ...record,
      createdAt: record.createdAt.toISOString(),
    }));

    // 计算累计总收入（把所有带 '+' 号的流水加起来）
    const totalIncome = records.reduce((sum, record) => {
      if (record.amountDisplay.startsWith("+")) {
        return sum + parseInt(record.amountDisplay.replace("+", ""), 10);
      }
      return sum;
    }, 0);

    return {
      success: true,
      data: {
        currentPoints: profile.points || 0,
        totalIncome: totalIncome,
        history: serializedRecords,
      },
    };
  } catch (error) {
    console.error("获取钱包数据失败:", error);
    return { success: false, message: "获取资产数据失败，请稍后再试" };
  }
}

// 充值积分
export async function rechargePointsAction(
  userId: string,
  amount: number,
  paymentMethod: string,
) {
  try {
    if (!amount || amount <= 0) {
      return { success: false, message: "充值金额必须大于0" };
    }

    // 计算赠送积分
    let bonus = 0;
    if (amount >= 1000) bonus = 300;
    else if (amount >= 500) bonus = 120;
    else if (amount >= 200) bonus = 40;
    else if (amount >= 100) bonus = 15;
    else if (amount >= 50) bonus = 5;

    const totalAmount = amount + bonus;

    // 执行充值事务
    await prisma.$transaction(async (tx) => {
      // 1. 更新用户积分余额
      await tx.userProfile.update({
        where: { userId },
        data: {
          points: {
            increment: totalAmount,
          },
        },
      });

      // 2. 创建资产流水记录
      await tx.assetRecord.create({
        data: {
          userId,
          assetType: "points",
          tradeType: "income",
          actionName: "积分充值",
          amountDisplay: `+${totalAmount}`,
        },
      });

      // 3. 如果有赠送，再创建一条赠送记录
      if (bonus > 0) {
        await tx.assetRecord.create({
          data: {
            userId,
            assetType: "points",
            tradeType: "income",
            actionName: "充值赠送",
            amountDisplay: `+${bonus}`,
          },
        });
      }
    });

    return {
      success: true,
      message: `成功充值 ${totalAmount} 积分${bonus > 0 ? `（含赠送 ${bonus} 积分）` : ""}`,
      data: {
        rechargedAmount: amount,
        bonusAmount: bonus,
        totalAmount: totalAmount,
      },
    };
  } catch (error) {
    console.error("充值失败:", error);
    return { success: false, message: "充值失败，请重试" };
  }
}
