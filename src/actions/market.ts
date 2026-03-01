"use server";

import { db } from "@/lib/db";

export async function getResourcesAction(keyword?: string, filterType?: string) {
  try {
    // 构建查询条件
    const whereClause: any = {};
    
    // 搜索词过滤
    if (keyword && keyword.trim() !== "") {
      whereClause.title = { contains: keyword };
    }

    // 分类过滤逻辑 (基于 price)
    if (filterType === "free") {
      whereClause.price = 0;
    } else if (filterType === "premium") {
      whereClause.price = { gt: 0 };
    }

    // 查询数据库
    const resources = await db.resource.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            username: true,
            userProfile: { select: { nickname: true, avatar: true } }
          }
        }
      }
    });

    // 序列化数据，将 Decimal 转换为 number
    const serializedResources = resources.map(resource => ({
      ...resource,
      price: Number(resource.price)
    }));

    return { success: true, data: serializedResources };
  } catch (error) {
    console.error("获取文库资源失败:", error);
    return { success: false, message: "获取数据失败", data: [] };
  }
}
