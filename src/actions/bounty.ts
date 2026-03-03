"use server";

import { prisma } from "@/lib/prisma";

// 获取悬赏列表
export async function getBountiesAction(
  filterType?: string,
  sortBy?: string,
  page: number = 1,
  pageSize: number = 10,
) {
  try {
    const whereClause: any = {
      bountyAmount: { gt: 0 },
    };

    // 状态过滤
    if (filterType === "open") {
      whereClause.status = "open";
    } else if (filterType === "closed") {
      whereClause.status = "closed";
    }

    // 排序逻辑
    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "amount_high") {
      orderBy = { bountyAmount: "desc" };
    } else if (sortBy === "amount_low") {
      orderBy = { bountyAmount: "asc" };
    } else if (sortBy === "joined") {
      orderBy = { bountyJoined: "desc" };
    }

    const skip = (page - 1) * pageSize;

    const bounties = await prisma.post.findMany({
      where: whereClause,
      orderBy: orderBy,
      include: {
        user: {
          include: { userProfile: true },
        },
      },
      skip,
      take: pageSize,
    });

    const totalCount = await prisma.post.count({
      where: whereClause,
    });

    const serializedBounties = bounties.map((bounty) => ({
      ...bounty,
      bountyAmount: Number(bounty.bountyAmount),
      authorAvatar:
        bounty.user?.userProfile?.avatar ||
        `https://api.dicebear.com/9.x/avataaars/svg?seed=${bounty.user?.id || bounty.authorName}`,
    }));

    return {
      success: true,
      data: serializedBounties,
      total: totalCount,
      hasMore: skip + pageSize < totalCount,
    };
  } catch (error) {
    console.error("获取悬赏列表失败:", error);
    return { success: false, message: "获取悬赏列表失败", data: [] };
  }
}

// 创建悬赏
export async function createBountyAction(
  userId: string,
  title: string,
  content: string,
  bountyAmount: number,
  type: string = "help",
  deadline?: Date,
) {
  try {
    // 检查用户积分是否足够
    const userProfile = await prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!userProfile || userProfile.points < bountyAmount) {
      return { success: false, message: "积分不足，无法发布悬赏" };
    }

    // 扣除积分
    await prisma.userProfile.update({
      where: { userId },
      data: { points: { decrement: bountyAmount } },
    });

    // 创建悬赏
    const bounty = await prisma.post.create({
      data: {
        userId,
        title,
        content,
        bountyAmount,
        bountyCurrency: "points",
        bountyJoined: 0,
        status: "open",
        type,
        authorName: userProfile.nickname || "匿名用户",
        deadline,
      },
    });

    // 记录资产变动
    await prisma.assetRecord.create({
      data: {
        userId,
        assetType: "points",
        tradeType: "expense",
        actionName: "发布悬赏",
        amountDisplay: `-${bountyAmount}`,
      },
    });

    return { success: true, message: "悬赏发布成功", data: bounty };
  } catch (error) {
    console.error("创建悬赏失败:", error);
    return { success: false, message: "发布悬赏失败，请重试" };
  }
}

// 参与悬赏
export async function joinBountyAction(postId: number, userId: string) {
  try {
    const bounty = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!bounty) {
      return { success: false, message: "悬赏不存在" };
    }

    if (bounty.status !== "open") {
      return { success: false, message: "该悬赏已结束" };
    }

    // 更新参与人数
    await prisma.post.update({
      where: { id: postId },
      data: { bountyJoined: { increment: 1 } },
    });

    return { success: true, message: "已参与悬赏" };
  } catch (error) {
    console.error("参与悬赏失败:", error);
    return { success: false, message: "参与失败，请重试" };
  }
}

// 结束悬赏并发放奖励
export async function settleBountyAction(
  postId: number,
  userId: string,
  winnerId: string,
) {
  try {
    const bounty = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!bounty) {
      return { success: false, message: "悬赏不存在" };
    }

    if (bounty.userId !== userId) {
      return { success: false, message: "无权操作" };
    }

    // 给获奖者发放积分
    await prisma.userProfile.update({
      where: { userId: winnerId },
      data: { points: { increment: Number(bounty.bountyAmount) } },
    });

    // 更新悬赏状态
    await prisma.post.update({
      where: { id: postId },
      data: { status: "closed" },
    });

    // 记录资产变动
    await prisma.assetRecord.create({
      data: {
        userId: winnerId,
        assetType: "points",
        tradeType: "income",
        actionName: "悬赏奖励",
        amountDisplay: `+${bounty.bountyAmount}`,
      },
    });

    return { success: true, message: "悬赏已结算" };
  } catch (error) {
    console.error("结算悬赏失败:", error);
    return { success: false, message: "结算失败，请重试" };
  }
}

// 检查并自动关闭超期悬赏
export async function checkAndCloseExpiredBountiesAction() {
  try {
    const now = new Date();

    // 找到所有已超期且状态为open的悬赏
    const expiredBounties = await prisma.post.findMany({
      where: {
        status: "open",
        deadline: {
          lt: now,
        },
      },
    });

    // 自动关闭这些悬赏并退还积分
    for (const bounty of expiredBounties) {
      await prisma.$transaction(async (tx) => {
        // 更新悬赏状态为已关闭
        await tx.post.update({
          where: { id: bounty.id },
          data: { status: "expired" },
        });

        // 退还积分给发布者
        if (bounty.bountyAmount > 0 && bounty.userId) {
          await tx.userProfile.update({
            where: { userId: bounty.userId },
            data: { points: { increment: Number(bounty.bountyAmount) } },
          });

          // 记录资产变动
          await tx.assetRecord.create({
            data: {
              userId: bounty.userId,
              assetType: "points",
              tradeType: "income",
              actionName: "悬赏超期退还",
              amountDisplay: `+${bounty.bountyAmount}`,
            },
          });
        }
      });
    }

    return {
      success: true,
      message: `已自动关闭 ${expiredBounties.length} 个超期悬赏`,
      count: expiredBounties.length,
    };
  } catch (error) {
    console.error("检查超期悬赏失败:", error);
    return { success: false, message: "检查失败", count: 0 };
  }
}

// 用户自主下架/撤回悬赏
export async function withdrawBountyAction(postId: number, userId: string) {
  try {
    const bounty = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!bounty) {
      return { success: false, message: "悬赏不存在" };
    }

    if (bounty.userId !== userId) {
      return { success: false, message: "无权操作，只能撤回自己发布的悬赏" };
    }

    if (bounty.status !== "open") {
      return { success: false, message: "该悬赏已结束或已撤回" };
    }

    await prisma.$transaction(async (tx) => {
      // 更新悬赏状态为已撤回
      await tx.post.update({
        where: { id: postId },
        data: { status: "withdrawn" },
      });

      // 退还积分给发布者
      if (bounty.bountyAmount > 0) {
        await tx.userProfile.update({
          where: { userId },
          data: { points: { increment: Number(bounty.bountyAmount) } },
        });

        // 记录资产变动
        await tx.assetRecord.create({
          data: {
            userId,
            assetType: "points",
            tradeType: "income",
            actionName: "撤回悬赏退还",
            amountDisplay: `+${bounty.bountyAmount}`,
          },
        });
      }
    });

    return { success: true, message: "悬赏已撤回，积分已退还" };
  } catch (error) {
    console.error("撤回悬赏失败:", error);
    return { success: false, message: "撤回失败，请重试" };
  }
}

// 追加悬赏积分
export async function increaseBountyAction(
  postId: number,
  userId: string,
  additionalAmount: number,
) {
  try {
    if (additionalAmount <= 0) {
      return { success: false, message: "追加金额必须大于0" };
    }

    const bounty = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!bounty) {
      return { success: false, message: "悬赏不存在" };
    }

    if (bounty.userId !== userId) {
      return { success: false, message: "无权操作，只能追加自己发布的悬赏" };
    }

    if (bounty.status !== "open") {
      return { success: false, message: "该悬赏已结束，无法追加" };
    }

    // 检查用户积分是否足够
    const userProfile = await prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!userProfile || userProfile.points < additionalAmount) {
      return { success: false, message: "积分不足，无法追加悬赏" };
    }

    await prisma.$transaction(async (tx) => {
      // 扣除用户积分
      await tx.userProfile.update({
        where: { userId },
        data: { points: { decrement: additionalAmount } },
      });

      // 更新悬赏金额
      await tx.post.update({
        where: { id: postId },
        data: {
          bountyAmount: {
            increment: additionalAmount,
          },
        },
      });

      // 记录资产变动
      await tx.assetRecord.create({
        data: {
          userId,
          assetType: "points",
          tradeType: "expense",
          actionName: "追加悬赏",
          amountDisplay: `-${additionalAmount}`,
        },
      });
    });

    return {
      success: true,
      message: `成功追加 ${additionalAmount} 积分`,
      newAmount: Number(bounty.bountyAmount) + additionalAmount,
    };
  } catch (error) {
    console.error("追加悬赏失败:", error);
    return { success: false, message: "追加失败，请重试" };
  }
}

// 编辑悬赏信息
export async function updateBountyAction(
  postId: number,
  userId: string,
  data: {
    title?: string;
    content?: string;
    type?: string;
    deadline?: Date | null;
  },
) {
  try {
    const bounty = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!bounty) {
      return { success: false, message: "悬赏不存在" };
    }

    if (bounty.userId !== userId) {
      return { success: false, message: "无权操作，只能编辑自己发布的悬赏" };
    }

    if (bounty.status !== "open") {
      return { success: false, message: "该悬赏已结束，无法编辑" };
    }

    // 更新悬赏信息
    const updatedBounty = await prisma.post.update({
      where: { id: postId },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.content && { content: data.content }),
        ...(data.type && { type: data.type }),
        ...(data.deadline !== undefined && { deadline: data.deadline }),
      },
    });

    return {
      success: true,
      message: "悬赏信息已更新",
      data: updatedBounty,
    };
  } catch (error) {
    console.error("更新悬赏失败:", error);
    return { success: false, message: "更新失败，请重试" };
  }
}

// 获取单个悬赏详情
export async function getBountyDetailAction(postId: number) {
  try {
    const bounty = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: {
          include: { userProfile: true },
        },
      },
    });

    if (!bounty) {
      return { success: false, message: "悬赏不存在" };
    }

    // 检查是否超期，如果超期则自动关闭
    if (
      bounty.status === "open" &&
      bounty.deadline &&
      new Date(bounty.deadline) < new Date()
    ) {
      // 自动关闭并退还积分
      await prisma.$transaction(async (tx) => {
        await tx.post.update({
          where: { id: postId },
          data: { status: "expired" },
        });

        if (bounty.bountyAmount > 0 && bounty.userId) {
          await tx.userProfile.update({
            where: { userId: bounty.userId },
            data: { points: { increment: Number(bounty.bountyAmount) } },
          });

          await tx.assetRecord.create({
            data: {
              userId: bounty.userId,
              assetType: "points",
              tradeType: "income",
              actionName: "悬赏超期退还",
              amountDisplay: `+${bounty.bountyAmount}`,
            },
          });
        }
      });

      bounty.status = "expired";
    }

    return {
      success: true,
      data: {
        ...bounty,
        bountyAmount: Number(bounty.bountyAmount),
        authorAvatar:
          bounty.user?.userProfile?.avatar ||
          `https://api.dicebear.com/9.x/avataaars/svg?seed=${bounty.user?.id || bounty.authorName}`,
      },
    };
  } catch (error) {
    console.error("获取悬赏详情失败:", error);
    return { success: false, message: "获取详情失败" };
  }
}
