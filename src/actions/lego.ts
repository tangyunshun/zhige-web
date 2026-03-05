"use server";

import { prisma } from "@/lib/prisma";

// 获取用户的乐高碎片
export async function getUserLegoClipsAction(userId: string) {
  try {
    const clips = await prisma.legoClip.findMany({
      where: { userId: userId },
      include: {
        resource: {
          select: { title: true, id: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // 序列化日期字段
    const serializedClips = clips.map((clip) => ({
      ...clip,
      createdAt: clip.createdAt.toISOString(),
    }));

    return { success: true, data: serializedClips };
  } catch (error) {
    console.error("获取乐高碎片失败:", error);
    return { success: false, message: "获取失败，请稍后再试" };
  }
}

// 删除单个乐高碎片
export async function deleteLegoClipAction(clipId: string, userId: string) {
  try {
    await prisma.legoClip.delete({
      where: {
        id: clipId,
        userId: userId, // 确保只能删除自己的
      },
    });
    return { success: true, message: "碎片已删除" };
  } catch (error) {
    console.error("删除乐高碎片失败:", error);
    return { success: false, message: "删除失败" };
  }
}

// 获取公域大盘的乐高碎片（带出剪藏者信息和原文链接）
export async function getPublicLegoClipsAction() {
  try {
    const clips = await prisma.legoClip.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          include: { userProfile: true },
        },
        resource: {
          select: { id: true, title: true },
        },
      },
    });

    // 序列化日期字段
    const serializedClips = clips.map((clip) => ({
      ...clip,
      createdAt: clip.createdAt.toISOString(),
    }));

    return { success: true, data: serializedClips };
  } catch (error) {
    console.error("获取乐高广场数据失败:", error);
    return { success: false, message: "获取失败，请稍后再试" };
  }
}

// 创建新的乐高碎片（剪藏）
export async function createLegoClipAction(
  userId: string,
  resourceId: number,
  content: string,
  note?: string,
) {
  try {
    // 检查是否已经剪藏过相同的文本
    const existing = await prisma.legoClip.findFirst({
      where: { userId: userId, content: content },
    });
    if (existing) return { success: false, message: "您已经剪藏过这段内容" };

    // 创建新碎片
    const clip = await prisma.legoClip.create({
      data: {
        userId: userId,
        resourceId: resourceId,
        content: content,
        note: note || null,
      },
    });
    return { success: true, message: "剪藏成功", data: clip };
  } catch (error) {
    console.error("创建乐高碎片失败:", error);
    return { success: false, message: "剪藏失败，请重试" };
  }
}

// 获取资源的剪藏统计
export async function getResourceClipStatsAction(resourceId: number) {
  try {
    // 获取剪藏总数
    const totalClips = await prisma.legoClip.count({
      where: { resourceId: resourceId },
    });

    // 获取剪藏的用户数（去重）
    const uniqueUsers = await prisma.legoClip.groupBy({
      by: ["userId"],
      where: { resourceId: resourceId },
    });

    // 获取每个用户的剪藏次数统计
    const userClipCounts = await prisma.legoClip.groupBy({
      by: ["userId"],
      where: { resourceId: resourceId },
      _count: { userId: true },
    });

    // 获取最近剪藏的5个用户（去重，按用户分组取最新）
    const recentClips = await prisma.legoClip.findMany({
      where: { resourceId: resourceId },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          include: { userProfile: true },
        },
      },
    });

    // 去重用户，保留每个用户的最新剪藏记录和剪藏次数
    const userMap = new Map();
    recentClips.forEach((clip) => {
      if (!userMap.has(clip.userId)) {
        const clipCount =
          userClipCounts.find((u) => u.userId === clip.userId)?._count.userId ||
          1;
        userMap.set(clip.userId, {
          ...clip,
          clipCount: clipCount,
        });
      }
    });

    // 取前5个不同的用户
    const uniqueRecentClips = Array.from(userMap.values()).slice(0, 5);

    // 获取所有被剪藏的文本片段（用于高亮显示）
    const allClips = await prisma.legoClip.findMany({
      where: { resourceId: resourceId },
      select: { content: true, userId: true, createdAt: true },
    });

    // 统计每段文字被剪藏的次数
    const contentCountMap = new Map();
    allClips.forEach((clip) => {
      const count = contentCountMap.get(clip.content) || 0;
      contentCountMap.set(clip.content, count + 1);
    });

    // 转换为数组，按剪藏次数排序
    const highlightedContents = Array.from(contentCountMap.entries())
      .map(([content, count]) => ({ content, count }))
      .sort((a, b) => b.count - a.count);

    return {
      success: true,
      data: {
        totalClips,
        uniqueUsers: uniqueUsers.length,
        recentClips: uniqueRecentClips,
        highlightedContents,
      },
    };
  } catch (error) {
    console.error("获取剪藏统计失败:", error);
    return { success: false, message: "获取统计失败" };
  }
}

// 转存别人的碎片到自己的库 (Fork)
export async function forkLegoClipAction(clipId: string, userId: string) {
  try {
    const originalClip = await prisma.legoClip.findUnique({
      where: { id: clipId },
    });
    if (!originalClip) return { success: false, message: "碎片不存在" };

    // 检查是否已经转存过相同的文本
    const existing = await prisma.legoClip.findFirst({
      where: { userId: userId, content: originalClip.content },
    });
    if (existing) return { success: false, message: "您的库中已有该碎片" };

    // 复制一份到当前用户库
    await prisma.legoClip.create({
      data: {
        userId: userId,
        resourceId: originalClip.resourceId,
        content: originalClip.content,
        note: "转存自乐高广场",
      },
    });
    return { success: true, message: "已成功转存至您的乐高库" };
  } catch (error) {
    console.error("转存碎片失败:", error);
    return { success: false, message: "转存失败" };
  }
}
