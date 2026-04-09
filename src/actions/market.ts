"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getResourcesAction(
  keyword?: string,
  filterType?: string,
  fileType?: string,
  minPrice?: number,
  maxPrice?: number,
  sortBy?: string,
  page: number = 1,
  pageSize: number = 20,
) {
  try {
    // 构建查询条件
    const whereClause: any = {
      // 只显示已上架的资源
      isPublished: true,
    };

    // 搜索词过滤
    if (keyword && keyword.trim() !== "") {
      whereClause.OR = [
        { title: { contains: keyword } },
        { description: { contains: keyword } },
        { authorName: { contains: keyword } },
      ];
    }

    // 分类过滤逻辑 (基于 price)
    if (filterType === "free") {
      whereClause.price = 0;
    } else if (filterType === "premium" || filterType === "paid") {
      whereClause.price = { gt: 0 };
    }

    // 文件类型过滤
    if (fileType && fileType !== "all") {
      whereClause.fileType = { contains: fileType };
    }

    // 价格范围过滤
    if (minPrice !== undefined) {
      whereClause.price = { ...whereClause.price, gte: minPrice };
    }
    if (maxPrice !== undefined) {
      whereClause.price = { ...whereClause.price, lte: maxPrice };
    }

    // 排序逻辑
    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "price_asc") {
      orderBy = { price: "asc" };
    } else if (sortBy === "price_desc") {
      orderBy = { price: "desc" };
    } else if (sortBy === "views") {
      orderBy = { views: "desc" };
    } else if (sortBy === "downloads") {
      orderBy = { downloads: "desc" };
    }

    // 查询数据库，包含用户信息
    // 先获取所有符合条件的资源，然后在内存中排序
    const allResources = await prisma.resource.findMany({
      where: whereClause,
      orderBy: orderBy,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
                ageRange: true,
                location: true,
              },
            },
          },
        },
      },
    });

    // 按原排序返回
    const resources = allResources;

    // 计算偏移量和分页
    const skip = (page - 1) * pageSize;
    const paginatedResources = resources.slice(skip, skip + pageSize);

    // 查询总数据量
    const totalCount = await prisma.resource.count({
      where: whereClause,
    });

    // 查询统计数据
    const stats = await prisma.resource.aggregate({
      where: whereClause,
      _sum: {
        views: true,
        downloads: true,
        purchases: true,
      },
    });

    // 获取所有资源的剪藏数量
    const resourceIds = paginatedResources.map((r) => r.id);
    const clipCounts = await prisma.legoClip.groupBy({
      by: ["resourceId"],
      where: { resourceId: { in: resourceIds } },
      _count: { resourceId: true },
    });

    // 创建剪藏数量映射
    const clipCountMap = new Map();
    clipCounts.forEach((item) => {
      clipCountMap.set(item.resourceId, item._count.resourceId);
    });

    // 序列化数据，将 Decimal 转换为 number
    const serializedResources = paginatedResources.map((resource) => {
      // 只通过userId关联获取用户信息
      const author = resource.user;

      // 处理头像：如果有用户信息，使用用户的头像；否则使用基于用户ID或作者名的默认头像
      let avatar = author?.userProfile?.avatar;
      if (!avatar) {
        // 优先使用用户ID作为seed，确保同一用户的默认头像一致
        const seed = author?.id || resource.authorName || "default";
        avatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4`;
      }

      // 处理作者名称：优先使用用户的昵称，否则使用数据库中的authorName
      let authorName = resource.authorName;
      if (author?.userProfile?.nickname) {
        authorName = author.userProfile.nickname;
      } else if (author?.username) {
        authorName = author.username;
      }

      return {
        ...resource,
        price: Number(resource.price),
        views: Number(resource.views) || 0,
        downloads: Number(resource.downloads) || 0,
        likes: Number(resource.likes) || 0,
        purchases: Number(resource.purchases) || 0,
        fileSize:
          typeof resource.fileSize === "object"
            ? Number(resource.fileSize)
            : resource.fileSize || "未知",
        createdAt:
          resource.createdAt?.toISOString() || new Date().toISOString(),
        // 使用用户信息（通过userId关联）
        user: author,
        // 更新作者名称，确保与用户信息一致
        authorName: authorName,
        // 添加处理后的头像字段
        authorAvatar: avatar,
        // 添加剪藏数量
        clipCount: clipCountMap.get(resource.id) || 0,
      };
    });

    return {
      success: true,
      message: "获取资源成功",
      data: serializedResources,
      total: totalCount,
      stats: {
        totalViews: Number(stats._sum.views) || 0,
        totalDownloads: Number(stats._sum.downloads) || 0,
        totalPurchases: Number(stats._sum.purchases) || 0,
      },
    };
  } catch (error) {
    console.error("获取资源列表失败:", error);
    return { success: false, message: "获取资源失败", data: [] };
  }
}

// 获取资源详情
export async function getResourceDetailAction(resourceId: number) {
  try {
    const resource = await prisma.resource.findUnique({
      where: { id: resourceId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
                ageRange: true,
                location: true,
              },
            },
          },
        },
      },
    });

    if (!resource) {
      return { success: false, message: "资源不存在" };
    }

    // 获取剪藏数量
    const clipCount = await prisma.legoClip.count({
      where: { resourceId: resource.id },
    });

    // 处理头像
    let avatar = resource.user?.userProfile?.avatar;
    if (!avatar) {
      const seed = resource.user?.id || resource.authorName || "default";
      avatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4`;
    }

    // 处理作者名称
    let authorName = resource.authorName;
    if (resource.user?.userProfile?.nickname) {
      authorName = resource.user.userProfile.nickname;
    } else if (resource.user?.username) {
      authorName = resource.user.username;
    }

    // 序列化数据
    const serializedResource = {
      ...resource,
      price: Number(resource.price),
      views: Number(resource.views) || 0,
      downloads: Number(resource.downloads) || 0,
      likes: Number(resource.likes) || 0,
      purchases: Number(resource.purchases) || 0,
      fileSize:
        typeof resource.fileSize === "object"
          ? Number(resource.fileSize)
          : resource.fileSize || "未知",
      authorName: authorName,
      authorAvatar: avatar,
      clipCount: clipCount,
      createdAt: resource.createdAt.toISOString(),
      author: {
        id: resource.user?.id || "",
        username: resource.user?.username || "",
        nickname: authorName,
        avatar: avatar,
        ageRange: resource.user?.userProfile?.ageRange,
        location: resource.user?.userProfile?.location,
      },
    };

    return {
      success: true,
      message: "获取资源详情成功",
      data: serializedResource,
    };
  } catch (error) {
    console.error("获取资源详情失败:", error);
    return { success: false, message: "获取资源详情失败" };
  }
}
