"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

export async function acquireResourceAction(
  resourceId: number,
  userId: string,
) {
  try {
    // 1. 获取资源信息和买家信息
    const resource = await prisma.resource.findUnique({
      where: { id: resourceId },
      include: { user: true }, // 获取卖家信息
    });

    // 从 cookie 获取当前登录用户的真实 ID
    const cookieStore = await cookies();
    const cookieUserId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    // 优先使用 cookie 中的用户ID（更可靠），如果传入的 userId 无效
    let effectiveUserId = userId;

    // 检查传入的 userId 是否有效
    const userExists = await prisma.user.findUnique({
      where: { id: userId },
    });

    // 如果传入的 userId 无效，但 cookie 中有用户ID，则使用 cookie 中的
    if (!userExists && cookieUserId) {
      const cookieUserExists = await prisma.user.findUnique({
        where: { id: cookieUserId },
      });
      if (cookieUserExists) {
        effectiveUserId = cookieUserId;
      }
    }

    if (!resource) {
      return { success: false, message: "资源不存在" };
    }

    // 最终检查用户是否存在
    const finalUserExists = await prisma.user.findUnique({
      where: { id: effectiveUserId },
    });

    if (!finalUserExists) {
      return { success: false, message: "用户不存在，请重新登录" };
    }

    let buyer = await prisma.userProfile.findUnique({
      where: { userId: userId },
    });

    // 如果用户没有 profile，自动创建一个
    if (!buyer) {
      buyer = await prisma.userProfile.create({
        data: {
          userId: userId,
          points: 0,
        },
      });
    }

    // 2. 免费资源或作者本人下载（直接放行）
    if (Number(resource.price) === 0 || resource.userId === userId) {
      await recordDownload(resourceId, userId);
      return { success: true, message: "获取成功", fileUrl: resource.fileUrl };
    }

    // 3. 检查是否已经购买过（避免重复扣费）
    const hasPurchased = await prisma.purchase.findFirst({
      where: { resourceId: resourceId, userId: userId },
    });

    if (hasPurchased) {
      await recordDownload(resourceId, userId);
      return {
        success: true,
        message: "您已购买过，免积分获取",
        fileUrl: resource.fileUrl,
      };
    }

    // 4. ================= 核心：开启数据库事务处理交易 =================
    const resourcePrice = Number(resource.price);

    if (buyer.points < resourcePrice) {
      return {
        success: false,
        message: `积分不足，需要 ${resourcePrice} 积分，当前余额 ${buyer.points}`,
      };
    }

    // 使用 Prisma 事务，确保扣费、加钱、生成记录同生共死
    await prisma.$transaction(async (tx) => {
      // 4.1 扣除买家积分
      await tx.userProfile.update({
        where: { userId: userId },
        data: { points: { decrement: resourcePrice } },
      });

      // 4.2 增加卖家积分（如果卖家存在）
      if (resource.userId) {
        await tx.userProfile.update({
          where: { userId: resource.userId },
          data: { points: { increment: resourcePrice } },
        });

        // 生成卖家收入流水
        await tx.assetRecord.create({
          data: {
            userId: resource.userId,
            assetType: "points",
            tradeType: "income",
            actionName: `资源被购买: ${resource.title.slice(0, 10)}...`,
            amountDisplay: `+${resourcePrice}`,
          },
        });
      }

      // 4.3 生成买家支出流水
      await tx.assetRecord.create({
        data: {
          userId: userId,
          assetType: "points",
          tradeType: "expense",
          actionName: `购买资源: ${resource.title.slice(0, 10)}...`,
          amountDisplay: `-${resourcePrice}`,
        },
      });

      // 4.4 插入购买记录
      await tx.purchase.create({
        data: {
          userId: userId,
          resourceId: resourceId,
          cost: resourcePrice,
        },
      });

      // 4.5 更新资源统计 (购买量+1)
      await tx.resource.update({
        where: { id: resourceId },
        data: { purchases: { increment: 1 } },
      });
    });

    // 5. 交易成功，记录下载并返回链接
    await recordDownload(resourceId, userId);
    return {
      success: true,
      message: `支付 ${resourcePrice} 积分成功！`,
      fileUrl: resource.fileUrl,
    };
  } catch (error: any) {
    console.error("交易事务失败:", error);
    return { success: false, message: "服务器处理交易失败，请稍后再试" };
  }
}

// 辅助函数：记录下载行为与更新统计
async function recordDownload(resourceId: number, userId: string) {
  try {
    await prisma.$transaction([
      prisma.downloadRecord.create({
        data: { resourceId, userId },
      }),
      prisma.resource.update({
        where: { id: resourceId },
        data: { downloads: { increment: 1 } },
      }),
    ]);
  } catch (error) {
    console.error("记录下载失败:", error);
  }
}
