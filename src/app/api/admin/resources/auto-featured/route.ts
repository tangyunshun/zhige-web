import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth-utils";

// POST - 智能推荐功能
export async function POST(request: NextRequest) {
  try {
    // 验证管理员权限
    const user = await getAuthUser();
    if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { action } = body;

    if (!action) {
      return NextResponse.json(
        { success: false, message: "缺少操作类型" },
        { status: 400 },
      );
    }

    // 智能推荐：根据综合评分自动设置精华资源
    if (action === "autoFeatured") {
      return await handleAutoFeatured();
    }

    // 智能置顶：根据热度自动置顶资源
    if (action === "autoPinned") {
      return await handleAutoPinned();
    }

    // 智能降权：降低低质量资源的权重
    if (action === "autoDownweight") {
      return await handleAutoDownweight();
    }

    // 一键智能更新：执行所有智能操作
    if (action === "autoAll") {
      return await handleAutoAll();
    }

    return NextResponse.json(
      { success: false, message: "不支持的操作类型" },
      { status: 400 },
    );
  } catch (error) {
    console.error("智能推荐功能执行失败:", error);
    return NextResponse.json(
      { success: false, message: "执行失败：" + (error instanceof Error ? error.message : String(error)) },
      { status: 500 },
    );
  }
}

// 智能推荐：根据综合评分设置精华资源
async function handleAutoFeatured() {
  // 获取所有已上架的资源
  const resources = await prisma.resource.findMany({
    where: {
      isPublished: true,
    },
    select: {
      id: true,
      title: true,
      views: true,
      downloads: true,
      purchases: true,
      likes: true,
      price: true,
      isFeatured: true,
      createdAt: true,
    },
  });

  // 计算每个资源的综合评分
  const scoredResources = resources.map((resource) => {
    // 综合评分算法：
    // - 下载量 * 10 分
    // - 购买量 * 20 分
    // - 点赞量 * 5 分
    // - 浏览量 * 1 分
    // - 价格加成：付费资源 * 1.2
    // - 时间衰减：越新资源权重越高
    const daysSinceCreated = Math.floor(
      (Date.now() - resource.createdAt.getTime()) / (1000 * 60 * 60 * 24),
    );
    const timeDecay = Math.max(0.5, 1 - daysSinceCreated / 365); // 每年衰减 50%

    const baseScore =
      resource.downloads * 10 +
      resource.purchases * 20 +
      resource.likes * 5 +
      resource.views * 1;

    const priceMultiplier = Number(resource.price) > 0 ? 1.2 : 1;
    const finalScore = baseScore * priceMultiplier * timeDecay;

    return {
      id: resource.id,
      title: resource.title,
      score: finalScore,
      isFeatured: resource.isFeatured,
    };
  });

  // 按评分排序
  scoredResources.sort((a, b) => b.score - a.score);

  // 前 10 名设为精华资源
  const top10Ids = scoredResources.slice(0, 10).map((r) => r.id);
  const notTop10Ids = scoredResources.slice(10).map((r) => r.id);

  // 批量更新
  let updatedCount = 0;

  // 设置前 10 名为精华
  if (top10Ids.length > 0) {
    const result = await prisma.resource.updateMany({
      where: {
        id: { in: top10Ids },
        isFeatured: false,
      },
      data: {
        isFeatured: true,
      },
    });
    updatedCount += result.count;
  }

  // 取消其他资源的精华状态
  if (notTop10Ids.length > 0) {
    const result = await prisma.resource.updateMany({
      where: {
        id: { in: notTop10Ids },
        isFeatured: true,
      },
      data: {
        isFeatured: false,
      },
    });
    updatedCount += result.count;
  }

  return NextResponse.json({
    success: true,
    message: `智能推荐完成：已更新 ${updatedCount} 个资源的精华状态，前 10 名已设为精华资源`,
    data: {
      totalResources: resources.length,
      featuredCount: top10Ids.length,
      updatedCount,
      topResources: scoredResources.slice(0, 10).map((r) => ({
        id: r.id,
        title: r.title,
        score: Math.round(r.score),
      })),
    },
  });
}

// 智能置顶：根据热度自动置顶资源
async function handleAutoPinned() {
  // 获取所有已上架的资源
  const resources = await prisma.resource.findMany({
    where: {
      isPublished: true,
    },
    select: {
      id: true,
      title: true,
      views: true,
      downloads: true,
      purchases: true,
      isPinned: true,
      createdAt: true,
    },
  });

  // 计算热度分数（最近 7 天的数据权重更高）
  const scoredResources = resources.map((resource) => {
    // 热度算法：
    // - 下载量 * 5 分
    // - 购买量 * 10 分
    // - 浏览量 * 0.5 分
    // - 时间衰减：最近 7 天数据权重翻倍
    const daysSinceCreated = Math.floor(
      (Date.now() - resource.createdAt.getTime()) / (1000 * 60 * 60 * 24),
    );
    const recentBoost = daysSinceCreated <= 7 ? 2 : 1;

    const hotScore =
      (resource.downloads * 5 +
        resource.purchases * 10 +
        resource.views * 0.5) *
      recentBoost;

    return {
      id: resource.id,
      title: resource.title,
      hotScore,
      isPinned: resource.isPinned,
    };
  });

  // 按热度排序
  scoredResources.sort((a, b) => b.hotScore - a.hotScore);

  // 前 3 名设为置顶
  const top3Ids = scoredResources.slice(0, 3).map((r) => r.id);
  const notTop3Ids = scoredResources.slice(3).map((r) => r.id);

  // 批量更新
  let updatedCount = 0;

  // 设置前 3 名为置顶
  if (top3Ids.length > 0) {
    const result = await prisma.resource.updateMany({
      where: {
        id: { in: top3Ids },
        isPinned: false,
      },
      data: {
        isPinned: true,
      },
    });
    updatedCount += result.count;
  }

  // 取消其他资源的置顶状态
  if (notTop3Ids.length > 0) {
    const result = await prisma.resource.updateMany({
      where: {
        id: { in: notTop3Ids },
        isPinned: true,
      },
      data: {
        isPinned: false,
      },
    });
    updatedCount += result.count;
  }

  return NextResponse.json({
    success: true,
    message: `智能置顶完成：已更新 ${updatedCount} 个资源的置顶状态，前 3 名已设为置顶资源`,
    data: {
      totalResources: resources.length,
      pinnedCount: top3Ids.length,
      updatedCount,
      topResources: scoredResources.slice(0, 3).map((r) => ({
        id: r.id,
        title: r.title,
        hotScore: Math.round(r.hotScore),
      })),
    },
  });
}

// 智能降权：降低低质量资源的权重
async function handleAutoDownweight() {
  // 获取所有已上架的资源
  const resources = await prisma.resource.findMany({
    where: {
      isPublished: true,
    },
    select: {
      id: true,
      title: true,
      views: true,
      downloads: true,
      purchases: true,
      likes: true,
      complaintCount: true,
      createdAt: true,
    },
  });

  // 识别低质量资源
  const lowQualityResources = resources.filter((resource) => {
    // 低质量判定标准：
    // 1. 创建超过 30 天
    // 2. 下载量 < 5 且 购买量 = 0 且 点赞量 < 3
    // 3. 投诉量 > 5
    const daysSinceCreated = Math.floor(
      (Date.now() - resource.createdAt.getTime()) / (1000 * 60 * 60 * 24),
    );

    const isOld = daysSinceCreated > 30;
    const isUnpopular =
      resource.downloads < 5 &&
      resource.purchases === 0 &&
      resource.likes < 3;
    const hasComplaints = Number(resource.complaintCount) > 5;

    return isOld && (isUnpopular || hasComplaints);
  });

  // 标记为低质量（可以通过降低搜索排名等方式，这里暂时标记）
  let updatedCount = 0;

  if (lowQualityResources.length > 0) {
    const ids = lowQualityResources.map((r) => r.id);
    const result = await prisma.resource.updateMany({
      where: {
        id: { in: ids },
      },
      data: {
        // 可以在这里添加低质量标记字段，或者调整排序权重
        // 暂时不修改数据，只返回统计信息
      },
    });
    updatedCount = result.count;
  }

  return NextResponse.json({
    success: true,
    message: `智能降权分析完成：识别到 ${lowQualityResources.length} 个低质量资源`,
    data: {
      totalResources: resources.length,
      lowQualityCount: lowQualityResources.length,
      lowQualityResources: lowQualityResources.slice(0, 10).map((r) => ({
        id: r.id,
        title: r.title,
        views: r.views,
        downloads: r.downloads,
        purchases: r.purchases,
        likes: r.likes,
        complaints: r.complaintCount,
      })),
    },
  });
}

// 一键智能更新：执行所有智能操作
async function handleAutoAll() {
  // 依次执行所有智能操作
  const featuredResult = await handleAutoFeatured();
  const pinnedResult = await handleAutoPinned();
  const downweightResult = await handleAutoDownweight();

  const featuredData = await featuredResult.json();
  const pinnedData = await pinnedResult.json();
  const downweightData = await downweightResult.json();

  return NextResponse.json({
    success: true,
    message: "一键智能更新完成：已执行智能推荐、智能置顶、智能降权",
    data: {
      featured: featuredData.data,
      pinned: pinnedData.data,
      downweight: downweightData.data,
    },
  });
}
