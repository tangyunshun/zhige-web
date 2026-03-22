import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MAX_PINNED_COUNT = 5;
const MAX_FEATURED_COUNT = 5;

// 计算资源的热度分数
function calculateHotScore(resource: {
  views: number;
  downloads: number;
  purchases: number;
  likes: number;
  createdAt: Date;
}): number {
  const now = new Date();
  const daysSinceCreation = Math.max(1, Math.floor((now.getTime() - resource.createdAt.getTime()) / (1000 * 60 * 60 * 24)));
  
  // 时间衰减因子：越新的资源权重越高
  const timeDecay = Math.exp(-daysSinceCreation / 30); // 30天衰减周期
  
  // 综合热度分数 = (阅读量 * 1 + 下载量 * 3 + 购买量 * 5 + 点赞数 * 2) * 时间衰减
  const score = (
    resource.views * 1 +
    resource.downloads * 3 +
    resource.purchases * 5 +
    resource.likes * 2
  ) * timeDecay;
  
  return score;
}

// 智能更新置顶资源
async function autoUpdatePinned() {
  try {
    // 获取最近7天内活跃的资源
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const resources = await prisma.resource.findMany({
      where: {
        status: "active",
        createdAt: { gte: sevenDaysAgo },
      },
      select: {
        id: true,
        views: true,
        downloads: true,
        purchases: true,
        likes: true,
        createdAt: true,
        isPinned: true,
      },
    });
    
    // 计算每个资源的热度分数
    const resourcesWithScore = resources.map((r) => ({
      id: r.id,
      score: calculateHotScore({
        views: Number(r.views),
        downloads: Number(r.downloads),
        purchases: Number(r.purchases),
        likes: Number(r.likes),
        createdAt: r.createdAt,
      }),
      isPinned: r.isPinned,
    }));
    
    // 按分数排序
    resourcesWithScore.sort((a, b) => b.score - a.score);
    
    // 获取前5个资源作为置顶候选
    const topResources = resourcesWithScore.slice(0, MAX_PINNED_COUNT);
    
    // 清除所有现有的置顶状态
    await prisma.resource.updateMany({
      where: { isPinned: true },
      data: { isPinned: false },
    });
    
    // 设置新的置顶资源
    if (topResources.length > 0) {
      await prisma.resource.updateMany({
        where: { id: { in: topResources.map((r) => r.id) } },
        data: { isPinned: true },
      });
    }
    
    return {
      success: true,
      message: `已自动更新 ${topResources.length} 个置顶资源`,
      data: topResources.map((r) => r.id),
    };
  } catch (error) {
    console.error("自动更新置顶失败:", error);
    return { success: false, message: "自动更新置顶失败" };
  }
}

// 智能更新精华资源
async function autoUpdateFeatured() {
  try {
    // 获取最近7天内活跃的资源
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const resources = await prisma.resource.findMany({
      where: {
        status: "active",
        createdAt: { gte: sevenDaysAgo },
      },
      select: {
        id: true,
        views: true,
        downloads: true,
        purchases: true,
        likes: true,
        createdAt: true,
        isFeatured: true,
      },
    });
    
    // 计算每个资源的热度分数（精华更看重购买量和点赞数）
    const resourcesWithScore = resources.map((r) => {
      const now = new Date();
      const daysSinceCreation = Math.max(1, Math.floor((now.getTime() - r.createdAt.getTime()) / (1000 * 60 * 60 * 24)));
      const timeDecay = Math.exp(-daysSinceCreation / 30);
      
      // 精华分数 = (阅读量 * 0.5 + 下载量 * 2 + 购买量 * 4 + 点赞数 * 3) * 时间衰减
      const score = (
        Number(r.views) * 0.5 +
        Number(r.downloads) * 2 +
        Number(r.purchases) * 4 +
        Number(r.likes) * 3
      ) * timeDecay;
      
      return {
        id: r.id,
        score,
        isFeatured: r.isFeatured,
      };
    });
    
    // 按分数排序
    resourcesWithScore.sort((a, b) => b.score - a.score);
    
    // 获取前5个资源作为精华候选
    const topResources = resourcesWithScore.slice(0, MAX_FEATURED_COUNT);
    
    // 清除所有现有的精华状态
    await prisma.resource.updateMany({
      where: { isFeatured: true },
      data: { isFeatured: false },
    });
    
    // 设置新的精华资源
    if (topResources.length > 0) {
      await prisma.resource.updateMany({
        where: { id: { in: topResources.map((r) => r.id) } },
        data: { isFeatured: true },
      });
    }
    
    return {
      success: true,
      message: `已自动更新 ${topResources.length} 个精华资源`,
      data: topResources.map((r) => r.id),
    };
  } catch (error) {
    console.error("自动更新精华失败:", error);
    return { success: false, message: "自动更新精华失败" };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;
    
    let result;
    
    switch (action) {
      case "autoPinned":
        result = await autoUpdatePinned();
        break;
        
      case "autoFeatured":
        result = await autoUpdateFeatured();
        break;
        
      case "autoAll":
        const pinnedResult = await autoUpdatePinned();
        const featuredResult = await autoUpdateFeatured();
        result = {
          success: true,
          message: "已自动更新置顶和精华资源",
          data: {
            pinned: pinnedResult,
            featured: featuredResult,
          },
        };
        break;
        
      default:
        return NextResponse.json(
          { success: false, error: "无效的操作" },
          { status: 400 }
        );
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error("智能更新失败:", error);
    return NextResponse.json(
      { success: false, error: "智能更新失败" },
      { status: 500 }
    );
  }
}

// GET 请求用于获取当前置顶和精华资源的状态
export async function GET() {
  try {
    const pinnedResources = await prisma.resource.findMany({
      where: { isPinned: true, status: "active" },
      select: {
        id: true,
        title: true,
        views: true,
        downloads: true,
        purchases: true,
        likes: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    
    const featuredResources = await prisma.resource.findMany({
      where: { isFeatured: true, status: "active" },
      select: {
        id: true,
        title: true,
        views: true,
        downloads: true,
        purchases: true,
        likes: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    
    return NextResponse.json({
      success: true,
      data: {
        pinned: pinnedResources.map((r) => ({
          ...r,
          views: Number(r.views),
          downloads: Number(r.downloads),
          purchases: Number(r.purchases),
          likes: Number(r.likes),
        })),
        featured: featuredResources.map((r) => ({
          ...r,
          views: Number(r.views),
          downloads: Number(r.downloads),
          purchases: Number(r.purchases),
          likes: Number(r.likes),
        })),
        pinnedCount: pinnedResources.length,
        featuredCount: featuredResources.length,
        maxPinned: MAX_PINNED_COUNT,
        maxFeatured: MAX_FEATURED_COUNT,
      },
    });
  } catch (error) {
    console.error("获取置顶精华状态失败:", error);
    return NextResponse.json(
      { success: false, error: "获取状态失败" },
      { status: 500 }
    );
  }
}
