"use server";

import { db } from "@/lib/db";

// 1. 获取首页数据 (热门资源 & 统计)
export async function getHomeData() {
  try {
    console.log("1. 开始执行 getHomeData..."); // 👈 监控点 1

    // A. 热门资源
    const rawHotFiles = await db.resource.findMany({
      where: { status: "PUBLISHED" }, // ⚠️ 注意：这里有个筛选条件
      orderBy: { sales: 'desc' },
      take: 4,
    });
    console.log(`2. 查到热门资源: ${rawHotFiles.length} 条`); // 👈 监控点 2

    // 🔥 修复点 1：把 Decimal 类型的 price 转成 Number
    const hotFiles = rawHotFiles.map(file => ({
      ...file,
      price: file.price.toNumber(), // Decimal -> Number
    }));

    // B. 最新帖子
    const rawPosts = await db.post.findMany({
      orderBy: { createdAt: 'desc' },
      take: 4,
      include: {
        author: {
          select: { username: true, avatar: true }
        }
      }
    });
    console.log(`3. 查到最新帖子: ${rawPosts.length} 条`); // 👈 监控点 3
    if (rawPosts.length > 0) {
        console.log("第一条帖子详情:", JSON.stringify(rawPosts[0], null, 2));
    }

    // 统计数据
    const userCount = await db.user.count();
    const resourceCount = await db.resource.count();
    
    return {
      success: true,
      data: {
        hotFiles,
        latestPosts: rawPosts,
        stats: { userCount, resourceCount }
      }
    };
  } catch (error) {
    console.error("首页数据获取失败:", error);
    return { success: false, data: null };
  }
}

// 2. 获取仪表盘数据 (概览、资源列表、钱包记录)
export async function getDashboardData(userId: string) {
  try {
    // A. 资源列表 (该用户发布的所有资源)
    const rawResources = await db.resource.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
    });

    // 🔥 修复点 2：把 Decimal 类型的 price 转成 Number
    const resources = rawResources.map(res => ({
      ...res,
      price: res.price.toNumber(),
    }));

    // B. 交易记录 (该用户的订单)
    const rawTransactions = await db.order.findMany({
      where: { userId: userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // 🔥 修复点 3：把 Decimal 类型的 amount 转成 Number
    const transactions = rawTransactions.map(t => ({
      ...t,
      amount: t.amount.toNumber(),
    }));

    // C. 统计总收益 (使用数据库聚合查询，比前端算更准)
    const revenueAggregation = await db.order.aggregate({
      _sum: { amount: true },
      where: {
        userId: userId,
        status: "PAID",
        amount: { gt: 0 } // 只算大于0的收入
      }
    });
    
    // 把聚合结果转为 Number，如果是 null 则为 0
    const totalRevenue = revenueAggregation._sum.amount
      ? revenueAggregation._sum.amount.toNumber()
      : 0;
    
    const pendingAudit = await db.resource.count({
      where: { authorId: userId, status: "PENDING" }
    });

    return {
      success: true,
      data: {
        resources,
        transactions,
        stats: {
          totalRevenue,
          assetCount: resources.length,
          pendingAudit
        }
      }
    };
  } catch (error) {
    console.error("仪表盘数据获取失败:", error);
    return { success: false, data: null };
  }
}