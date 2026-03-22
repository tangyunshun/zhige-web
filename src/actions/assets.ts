"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const MOCK_USER_ID = "user_demo_001";

export async function getMyAssets(
  type: "purchased" | "favorite" | "download",
  query: string = "",
  filterType: string = "ALL",
  dateRange: string = "ALL",
  startDate: string = "",
  endDate: string = "",
  priceRange: string = "ALL",
  minPoint: number | null = null,
  maxPoint: number | null = null,
  page: number = 1,
  pageSize: number = 9,
) {
  try {
    // 1. 自动修复用户
    let user = await prisma.user.findUnique({ where: { id: MOCK_USER_ID } });
    if (!user) {
      await prisma.user.create({
        data: {
          id: MOCK_USER_ID,
          username: "demo_user",
          password: "password123",
        },
      });

      // 创建用户资料
      await prisma.userProfile.create({
        data: {
          id: "profile_demo_001",
          userId: MOCK_USER_ID,
          nickname: "演示用户",
        },
      });
    }

    // 2. 构造筛选
    let whereClause: any = { userId: MOCK_USER_ID };
    let resourceWhere: any = {};

    if (query) resourceWhere.title = { contains: query };
    if (filterType !== "ALL") resourceWhere.resourceType = filterType;

    // 价格筛选
    if (priceRange === "free") resourceWhere.price = 0;
    else if (priceRange === "paid") resourceWhere.price = { gt: 0 };

    // 区间筛选
    if (minPoint !== null || maxPoint !== null) {
      resourceWhere.price = { ...resourceWhere.price }; // 确保对象存在
      if (minPoint !== null) resourceWhere.price.gte = minPoint;
      if (maxPoint !== null) resourceWhere.price.lte = maxPoint;
    }

    whereClause.resource = resourceWhere;

    // 时间筛选
    if (dateRange !== "ALL") {
      const now = new Date();
      const past = new Date();
      if (dateRange === "custom" && startDate && endDate) {
        whereClause.createdAt = {
          gte: new Date(startDate),
          lte: new Date(endDate),
        };
      } else {
        let days = 0;
        if (dateRange === "recent_3") days = 3;
        else if (dateRange === "recent_7") days = 7;
        else if (dateRange === "recent_30") days = 30;
        else if (dateRange === "recent_180") days = 180;
        else if (dateRange === "recent_365") days = 365;

        if (days > 0) {
          past.setDate(now.getDate() - days);
          whereClause.createdAt = { gte: past };
        }
      }
    }

    // 3. 计算分页与统计
    const skip = (page - 1) * pageSize;
    const includeConfig = {
      resource: true,
    };

    let data;
    let totalCount;
    let totalCost = 0;

    // 计算总消费 (所有记录)
    if (type === "purchased") {
      const all = await prisma.purchase.findMany({
        where: { userId: MOCK_USER_ID },
        select: { cost: true },
      });
      totalCost = all.reduce((acc, cur) => acc + cur.cost, 0);

      [data, totalCount] = await Promise.all([
        prisma.purchase.findMany({
          where: whereClause,
          include: includeConfig,
          orderBy: { createdAt: "desc" },
          skip,
          take: pageSize,
        }),
        prisma.purchase.count({ where: whereClause }),
      ]);
    } else if (type === "favorite") {
      [data, totalCount] = await Promise.all([
        prisma.favorite.findMany({
          where: whereClause,
          include: includeConfig,
          orderBy: { createdAt: "desc" },
          skip,
          take: pageSize,
        }),
        prisma.favorite.count({ where: whereClause }),
      ]);
    } else {
      [data, totalCount] = await Promise.all([
        prisma.downloadRecord.findMany({
          where: whereClause,
          include: { resource: true },
          orderBy: { createdAt: "desc" },
          skip,
          take: pageSize,
        }),
        prisma.downloadRecord.count({ where: whereClause }),
      ]);
    }

    return {
      success: true,
      data: data.map((item: any) => ({
        ...item,
        cost: item.cost ? Number(item.cost) : 0,
        resource: item.resource ? {
          ...item.resource,
          price: Number(item.resource.price),
          views: Number(item.resource.views) || 0,
          downloads: Number(item.resource.downloads) || 0,
          likes: Number(item.resource.likes) || 0,
          purchases: Number(item.resource.purchases) || 0,
          complaintCount: Number(item.resource.complaintCount) || 0,
          totalRevenue: item.resource.totalRevenue ? Number(item.resource.totalRevenue) : 0,
          createdAt: item.resource.createdAt?.toISOString() || new Date().toISOString(),
        } : null,
        createdAt: item.createdAt?.toISOString() || new Date().toISOString(),
      })),
      total: totalCount,
      totalCost,
      page,
      pageSize,
    };
  } catch (error) {
    console.error("API Error:", error);
    return {
      success: false,
      message: "Error",
      data: [],
      total: 0,
      totalCost: 0,
    };
  }
}

export async function downloadResource(resourceId: string) {
  try {
    await prisma.downloadRecord.create({
      data: {
        userId: MOCK_USER_ID,
        resourceId: parseInt(resourceId),
        ip: "127.0.0.1",
      },
    });
    return { success: true };
  } catch {
    return { success: false };
  }
}

export async function removeFavorite(id: string) {
  try {
    await prisma.favorite.delete({ where: { id } });
    revalidatePath("/demo/assets");
    return { success: true };
  } catch {
    return { success: false };
  }
}
