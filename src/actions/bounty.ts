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
      createdAt: bounty.createdAt.toISOString(),
      updatedAt: bounty.updatedAt.toISOString(),
      deadline: bounty.deadline ? bounty.deadline.toISOString() : null,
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

    // 序列化数据，将 Decimal 转换为 number
    const serializedBounty = {
      ...bounty,
      bountyAmount: Number(bounty.bountyAmount),
      createdAt: bounty.createdAt.toISOString(),
      updatedAt: bounty.updatedAt.toISOString(),
      deadline: bounty.deadline ? bounty.deadline.toISOString() : null,
    };

    return { success: true, message: "悬赏发布成功", data: serializedBounty };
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
        if (Number(bounty.bountyAmount) > 0 && bounty.userId) {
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

// 用户自主下架/撤回悬赏（增强版：已有提交则不可撤回）
export async function withdrawBountyAction(postId: number, userId: string) {
  try {
    const bounty = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        bountySubmissions: true,
      },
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

    // V2 风控：如果已有专家揭榜，不可强行撤回
    if (bounty.bountySubmissions.length > 0) {
      return {
        success: false,
        message: "已有专家揭榜，不可强行撤回。如有纠纷请申请官方介入",
        canAppeal: true,
      };
    }

    await prisma.$transaction(async (tx) => {
      // 更新悬赏状态为已撤回
      await tx.post.update({
        where: { id: postId },
        data: { status: "closed" }, // 使用 closed 替代 withdrawn，统一状态机
      });

      // 退还积分给发布者
      if (Number(bounty.bountyAmount) > 0) {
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

        if (Number(bounty.bountyAmount) > 0 && bounty.userId) {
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

import { revalidatePath } from "next/cache";

// 3. 获取悬赏详情及所有接单记录
export async function getBountyDetailWithSubmissionsAction(postId: number) {
  try {
    const bounty = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: { include: { userProfile: true } },
        bountySubmissions: {
          orderBy: { createdAt: "asc" },
          include: { user: { include: { userProfile: true } } },
        },
      },
    });
    if (!bounty) return { success: false, message: "悬赏单不存在" };
    // 检查是否是悬赏（bountyAmount > 0）
    if (Number(bounty.bountyAmount) <= 0) {
      return { success: false, message: "该帖子不是悬赏" };
    }

    // 处理作者头像
    const authorAvatar =
      bounty.user?.userProfile?.avatar ||
      `https://api.dicebear.com/9.x/avataaars/svg?seed=${bounty.user?.id || bounty.authorName}`;

    // 序列化数据，将 Decimal 转换为数字，Date 转换为 ISO 字符串
    const serializedBounty = {
      ...bounty,
      bountyAmount: Number(bounty.bountyAmount),
      createdAt: bounty.createdAt.toISOString(),
      updatedAt: bounty.updatedAt.toISOString(),
      deadline: bounty.deadline ? bounty.deadline.toISOString() : null,
      expireAt: bounty.expireAt ? bounty.expireAt.toISOString() : null,
      authorAvatar,
      bountySubmissions: bounty.bountySubmissions.map((sub) => ({
        ...sub,
        createdAt: sub.createdAt.toISOString(),
        updatedAt: sub.updatedAt.toISOString(),
        editedAt: sub.editedAt ? sub.editedAt.toISOString() : null,
      })),
    };

    return { success: true, data: serializedBounty };
  } catch (error) {
    console.error("获取悬赏详情失败:", error);
    return {
      success: false,
      message: "获取详情失败: " + (error as Error).message,
    };
  }
}

// 4. 用户接单 (提交解决方案)
export async function submitBountySolutionAction(
  postId: number,
  userId: string,
  content: string,
) {
  if (!content.trim()) return { success: false, message: "交付内容不能为空" };
  try {
    // 检查是否已经提交过
    const existing = await prisma.bountySubmission.findFirst({
      where: { postId, userId },
    });
    if (existing)
      return {
        success: false,
        message: "您已经投递过了，请耐心等待发榜人审核",
      };

    await prisma.$transaction([
      prisma.bountySubmission.create({
        data: { postId, userId, content },
      }),
      prisma.post.update({
        where: { id: postId },
        data: { bountyJoined: { increment: 1 } },
      }),
    ]);

    revalidatePath(`/bounty/${postId}`);
    return { success: true, message: "投递成功！祝您顺利中标！" };
  } catch (error) {
    return { success: false, message: "投递失败，请稍后重试" };
  }
}

// 5. 发榜人采纳方案 (核心分润事务：将系统托管的积分打给接单人)
export async function acceptBountySolutionAction(
  submissionId: string,
  postId: number,
  issuerId: string,
) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      // A. 校验悬赏单是否属于当前操作者，且状态是否为 open
      const post = await tx.post.findUnique({ where: { id: postId } });
      if (!post || post.userId !== issuerId)
        throw new Error("非法操作：您不是发榜人");
      if (post.status !== "open") throw new Error("该悬赏单已结案");

      // B. 校验提交记录
      const submission = await tx.bountySubmission.findUnique({
        where: { id: submissionId },
      });
      if (!submission) throw new Error("该交付记录不存在");

      const rewardAmount = Number(post.bountyAmount);

      // C. 更新提交状态为采纳
      await tx.bountySubmission.update({
        where: { id: submissionId },
        data: { status: "accepted" },
      });

      // D. 更新帖子状态为已解决
      await tx.post.update({
        where: { id: postId },
        data: { status: "resolved" },
      });

      // E. 将悬赏金打入接单人的钱包，并记录流水
      await tx.userProfile.update({
        where: { userId: submission.userId },
        data: { points: { increment: rewardAmount } },
      });

      await tx.assetRecord.create({
        data: {
          userId: submission.userId,
          assetType: "points",
          tradeType: "income",
          actionName: `揭榜成功: ${post.title.slice(0, 15)}`,
          amountDisplay: `+${rewardAmount}`,
        },
      });

      return true;
    });

    revalidatePath(`/bounty/${postId}`);
    return { success: true, message: "已成功采纳！积分已自动打入对方账户。" };
  } catch (error: any) {
    return { success: false, message: error.message || "采纳失败" };
  }
}

// 6. 添加评论
export async function addCommentAction(
  postId: number,
  userId: string,
  content: string,
) {
  try {
    if (!content.trim()) {
      return { success: false, message: "评论内容不能为空" };
    }

    const comment = await prisma.comment.create({
      data: {
        postId,
        userId,
        content,
      },
    });

    revalidatePath(`/bounty/${postId}`);
    return { success: true, message: "评论成功", data: comment };
  } catch (error) {
    console.error("添加评论失败:", error);
    return { success: false, message: "评论失败，请重试" };
  }
}

// 7. 获取评论列表
export async function getCommentsAction(postId: number) {
  try {
    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          include: { userProfile: true },
        },
      },
    });

    const serializedComments = comments.map((comment) => ({
      ...comment,
      createdAt: comment.createdAt.toISOString(),
      user: {
        ...comment.user,
        userProfile: comment.user?.userProfile || null,
      },
    }));

    return { success: true, data: serializedComments };
  } catch (error) {
    console.error("获取评论失败:", error);
    return { success: false, message: "获取评论失败", data: [] };
  }
}

// 8. 举报内容
export async function reportContentAction(
  contentId: string,
  contentType: "post" | "comment" | "submission",
  userId: string,
  reason: string,
) {
  try {
    await prisma.report.create({
      data: {
        contentId,
        contentType,
        userId,
        reason,
      },
    });

    return { success: true, message: "举报成功，我们会尽快处理" };
  } catch (error) {
    console.error("举报失败:", error);
    return { success: false, message: "举报失败，请重试" };
  }
}

// 9. 收藏悬赏
export async function toggleFavoriteAction(postId: number, userId: string) {
  try {
    const existing = await prisma.favorite.findFirst({
      where: { postId, userId },
    });

    if (existing) {
      // 取消收藏
      await prisma.favorite.delete({
        where: { id: existing.id },
      });
      return { success: true, message: "已取消收藏", isFavorite: false };
    } else {
      // 添加收藏
      await prisma.favorite.create({
        data: { postId, userId },
      });
      return { success: true, message: "收藏成功", isFavorite: true };
    }
  } catch (error) {
    console.error("收藏操作失败:", error);
    return { success: false, message: "操作失败，请重试" };
  }
}

// 10. 检查是否已收藏
export async function checkFavoriteAction(postId: number, userId: string) {
  try {
    const existing = await prisma.favorite.findFirst({
      where: { postId, userId },
    });

    return { success: true, isFavorite: !!existing };
  } catch (error) {
    console.error("检查收藏状态失败:", error);
    return { success: false, isFavorite: false };
  }
}

// ================= 悬赏大厅 V2：新增 Actions =================

// 11. 编辑已提交的方案（提交者在未被采纳前可编辑）
export async function updateSubmissionAction(
  submissionId: string,
  userId: string,
  newContent: string,
) {
  try {
    if (!newContent.trim()) {
      return { success: false, message: "方案内容不能为空" };
    }

    const submission = await prisma.bountySubmission.findUnique({
      where: { id: submissionId },
      include: { post: true },
    });

    if (!submission) {
      return { success: false, message: "方案不存在" };
    }

    if (submission.userId !== userId) {
      return { success: false, message: "无权编辑，只能编辑自己的方案" };
    }

    if (submission.status === "accepted") {
      return { success: false, message: "方案已被采纳，无法编辑" };
    }

    if (submission.post.status !== "open") {
      return { success: false, message: "悬赏已结束，无法编辑方案" };
    }

    // 更新方案内容
    const updatedSubmission = await prisma.bountySubmission.update({
      where: { id: submissionId },
      data: {
        content: newContent,
        editCount: { increment: 1 },
        editedAt: new Date(),
      },
    });

    revalidatePath(`/bounty/${submission.postId}`);
    return {
      success: true,
      message: "方案已更新",
      data: {
        ...updatedSubmission,
        createdAt: updatedSubmission.createdAt.toISOString(),
        updatedAt: updatedSubmission.updatedAt.toISOString(),
        editedAt: updatedSubmission.editedAt?.toISOString() || null,
      },
    };
  } catch (error) {
    console.error("编辑方案失败:", error);
    return { success: false, message: "编辑失败，请重试" };
  }
}

// 12. 撤回已提交的方案（提交者在未被采纳前可撤回）
export async function withdrawSubmissionAction(
  submissionId: string,
  userId: string,
) {
  try {
    const submission = await prisma.bountySubmission.findUnique({
      where: { id: submissionId },
      include: { post: true },
    });

    if (!submission) {
      return { success: false, message: "方案不存在" };
    }

    if (submission.userId !== userId) {
      return { success: false, message: "无权撤回，只能撤回自己的方案" };
    }

    if (submission.status === "accepted") {
      return { success: false, message: "方案已被采纳，无法撤回" };
    }

    await prisma.$transaction(async (tx) => {
      // 删除方案
      await tx.bountySubmission.delete({
        where: { id: submissionId },
      });

      // 减少悬赏参与人数
      await tx.post.update({
        where: { id: submission.postId },
        data: { bountyJoined: { decrement: 1 } },
      });
    });

    revalidatePath(`/bounty/${submission.postId}`);
    return { success: true, message: "方案已撤回" };
  } catch (error) {
    console.error("撤回方案失败:", error);
    return { success: false, message: "撤回失败，请重试" };
  }
}

// 13. 在方案下添加追问/回复
export async function addSubmissionReplyAction(
  submissionId: string,
  userId: string,
  content: string,
  type: "question" | "answer" = "question",
  parentId?: string,
) {
  try {
    if (!content.trim()) {
      return { success: false, message: "回复内容不能为空" };
    }

    const submission = await prisma.bountySubmission.findUnique({
      where: { id: submissionId },
      include: { post: true },
    });

    if (!submission) {
      return { success: false, message: "方案不存在" };
    }

    // 检查权限：只有发榜人或提交者可以参与追问
    const isIssuer = submission.post.userId === userId;
    const isSubmitter = submission.userId === userId;

    if (!isIssuer && !isSubmitter) {
      return { success: false, message: "无权参与此方案的讨论" };
    }

    const reply = await prisma.submissionReply.create({
      data: {
        submissionId,
        userId,
        content,
        type,
        parentId,
      },
      include: {
        user: { include: { userProfile: true } },
      },
    });

    revalidatePath(`/bounty/${submission.postId}`);
    return {
      success: true,
      message: "回复成功",
      data: {
        ...reply,
        createdAt: reply.createdAt.toISOString(),
        updatedAt: reply.updatedAt.toISOString(),
      },
    };
  } catch (error) {
    console.error("添加回复失败:", error);
    return { success: false, message: "回复失败，请重试" };
  }
}

// 14. 获取方案的追问/回复列表
export async function getSubmissionRepliesAction(submissionId: string) {
  try {
    const replies = await prisma.submissionReply.findMany({
      where: { submissionId },
      orderBy: { createdAt: "asc" },
      include: {
        user: { include: { userProfile: true } },
        children: {
          include: {
            user: { include: { userProfile: true } },
          },
        },
      },
    });

    const serializedReplies = replies.map((reply) => ({
      ...reply,
      createdAt: reply.createdAt.toISOString(),
      updatedAt: reply.updatedAt.toISOString(),
      children: reply.children.map((child) => ({
        ...child,
        createdAt: child.createdAt.toISOString(),
        updatedAt: child.updatedAt.toISOString(),
      })),
    }));

    return { success: true, data: serializedReplies };
  } catch (error) {
    console.error("获取回复列表失败:", error);
    return { success: false, message: "获取失败", data: [] };
  }
}

// 15. 创建申诉（触发帖子状态变为 appealing）
export async function createAppealAction(
  postId: number,
  appellantId: string,
  reason: string,
  type: "issuer_withdraw" | "submitter_fraud" | "other" = "other",
  respondentId?: string,
  evidence?: string,
) {
  try {
    if (!reason.trim()) {
      return { success: false, message: "申诉理由不能为空" };
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { bountySubmissions: true },
    });

    if (!post) {
      return { success: false, message: "悬赏不存在" };
    }

    // 检查申诉资格：必须是发榜人或提交者
    const isIssuer = post.userId === appellantId;
    const isSubmitter = post.bountySubmissions.some(
      (s) => s.userId === appellantId,
    );

    if (!isIssuer && !isSubmitter) {
      return { success: false, message: "无权申诉，您未参与此悬赏" };
    }

    // 检查是否已有进行中的申诉
    const existingAppeal = await prisma.appeal.findFirst({
      where: {
        postId,
        status: { in: ["pending", "processing"] },
      },
    });

    if (existingAppeal) {
      return { success: false, message: "该悬赏已有进行中的申诉" };
    }

    // 创建申诉并更新帖子状态
    const result = await prisma.$transaction(async (tx) => {
      // 创建申诉记录
      const appeal = await tx.appeal.create({
        data: {
          postId,
          appellantId,
          respondentId,
          type,
          reason,
          evidence,
          status: "pending",
        },
      });

      // 更新帖子状态为申诉中
      await tx.post.update({
        where: { id: postId },
        data: { status: "appealing" },
      });

      return appeal;
    });

    revalidatePath(`/bounty/${postId}`);
    return {
      success: true,
      message: "申诉已提交，平台将尽快处理",
      data: {
        ...result,
        createdAt: result.createdAt.toISOString(),
        updatedAt: result.updatedAt.toISOString(),
      },
    };
  } catch (error) {
    console.error("创建申诉失败:", error);
    return { success: false, message: "申诉提交失败，请重试" };
  }
}

// 16. 获取申诉状态
export async function getAppealStatusAction(postId: number) {
  try {
    const appeal = await prisma.appeal.findFirst({
      where: { postId },
      orderBy: { createdAt: "desc" },
      include: {
        appellant: { include: { userProfile: true } },
        respondent: { include: { userProfile: true } },
      },
    });

    if (!appeal) {
      return { success: true, hasAppeal: false, data: null };
    }

    return {
      success: true,
      hasAppeal: true,
      data: {
        ...appeal,
        createdAt: appeal.createdAt.toISOString(),
        updatedAt: appeal.updatedAt.toISOString(),
        resolvedAt: appeal.resolvedAt?.toISOString() || null,
      },
    };
  } catch (error) {
    console.error("获取申诉状态失败:", error);
    return { success: false, message: "获取失败", hasAppeal: false };
  }
}

// 17. 检查悬赏是否过期（惰性检查）
export async function checkBountyExpiredAction(postId: number) {
  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return { success: false, message: "悬赏不存在" };
    }

    // 检查是否过期
    const isExpired =
      post.status === "open" &&
      post.expireAt &&
      new Date(post.expireAt) < new Date();

    if (isExpired) {
      // 自动关闭并退还积分
      await prisma.$transaction(async (tx) => {
        await tx.post.update({
          where: { id: postId },
          data: { status: "closed" },
        });

        if (Number(post.bountyAmount) > 0 && post.userId) {
          await tx.userProfile.update({
            where: { userId: post.userId },
            data: { points: { increment: Number(post.bountyAmount) } },
          });

          await tx.assetRecord.create({
            data: {
              userId: post.userId,
              assetType: "points",
              tradeType: "income",
              actionName: "悬赏过期退还",
              amountDisplay: `+${post.bountyAmount}`,
            },
          });
        }
      });

      return {
        success: true,
        isExpired: true,
        message: "悬赏已过期并自动关闭，积分已退还",
      };
    }

    return { success: true, isExpired: false };
  } catch (error) {
    console.error("检查过期状态失败:", error);
    return { success: false, message: "检查失败" };
  }
}

// 18. 获取我发布的悬赏列表
export async function getMyPostedBountiesAction(
  userId: string,
  page: number = 1,
  pageSize: number = 10,
) {
  try {
    const skip = (page - 1) * pageSize;

    const [bounties, totalCount] = await Promise.all([
      prisma.post.findMany({
        where: {
          userId,
          bountyAmount: { gt: 0 },
        },
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { bountySubmissions: true },
          },
        },
        skip,
        take: pageSize,
      }),
      prisma.post.count({
        where: {
          userId,
          bountyAmount: { gt: 0 },
        },
      }),
    ]);

    const serializedBounties = bounties.map((bounty) => ({
      ...bounty,
      bountyAmount: Number(bounty.bountyAmount),
      createdAt: bounty.createdAt.toISOString(),
      updatedAt: bounty.updatedAt.toISOString(),
      deadline: bounty.deadline ? bounty.deadline.toISOString() : null,
      expireAt: bounty.expireAt ? bounty.expireAt.toISOString() : null,
      submissionCount: bounty._count.bountySubmissions,
    }));

    return {
      success: true,
      data: serializedBounties,
      total: totalCount,
      hasMore: skip + pageSize < totalCount,
    };
  } catch (error) {
    console.error("获取我的悬赏失败:", error);
    return { success: false, message: "获取失败", data: [] };
  }
}

// 19. 获取我参与的悬赏列表
export async function getMySubmissionsAction(
  userId: string,
  page: number = 1,
  pageSize: number = 10,
) {
  try {
    const skip = (page - 1) * pageSize;

    const [submissions, totalCount] = await Promise.all([
      prisma.bountySubmission.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
          post: true,
        },
        skip,
        take: pageSize,
      }),
      prisma.bountySubmission.count({
        where: { userId },
      }),
    ]);

    const serializedSubmissions = submissions.map((submission) => ({
      ...submission,
      createdAt: submission.createdAt.toISOString(),
      updatedAt: submission.updatedAt.toISOString(),
      editedAt: submission.editedAt?.toISOString() || null,
      post: {
        ...submission.post,
        bountyAmount: Number(submission.post.bountyAmount),
        createdAt: submission.post.createdAt.toISOString(),
        updatedAt: submission.post.updatedAt.toISOString(),
        deadline: submission.post.deadline
          ? submission.post.deadline.toISOString()
          : null,
        expireAt: submission.post.expireAt
          ? submission.post.expireAt.toISOString()
          : null,
      },
    }));

    return {
      success: true,
      data: serializedSubmissions,
      total: totalCount,
      hasMore: skip + pageSize < totalCount,
    };
  } catch (error) {
    console.error("获取我的参与记录失败:", error);
    return { success: false, message: "获取失败", data: [] };
  }
}
