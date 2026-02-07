"use server";

import { db } from "@/lib/db";

// 1. 获取首页数据 (热门资源 & 统计)
export async function getHomeData() {
  try {
    console.log("1. 开始执行 getHomeData..."); // 👈 监控点 1

    // A. 从数据库查询热门资源 (按浏览量排序，取前4个)
    console.log("2. 从数据库查询热门资源...");
    const rawHotResources = await db.Resource.findMany({
      orderBy: { views: 'desc' },
      take: 4,
      include: {
        user: true
      }
    });

    // 转换热门资源数据格式，确保与前端期望一致
    const hotFiles = rawHotResources.map(resource => {
      // 提取文件扩展名
      const ext = resource.fileUrl ? resource.fileUrl.split('.').pop()?.toUpperCase() : 'FILE';
      
      // 根据价格和浏览量生成标签和颜色
      let tag = '';
      let color = '';
      
      if (resource.price === 0) {
        tag = '🆓 免费';
        color = 'text-green-500 bg-green-100';
      } else if (resource.views > 1000) {
        tag = '🔥 热销';
        color = 'text-red-500 bg-red-100';
      } else if (resource.views > 500) {
        tag = '🚀 爆款';
        color = 'text-green-500 bg-green-100';
      } else {
        tag = '⭐ 推荐';
        color = 'text-blue-500 bg-blue-100';
      }

      return {
        id: resource.id,
        title: resource.title,
        author: resource.user?.username || '未知作者', // 使用真实的用户信息
        size: resource.fileSize || '未知',
        price: resource.price,
        ext: ext || 'FILE',
        tag,
        color,
        views: resource.views || 0,
        downloads: resource.downloads || 0,
        purchases: 0 // 数据库中没有该字段
      };
    });

    // B. 从数据库查询最新帖子 (按创建时间排序，取前4个)
    console.log("3. 从数据库查询最新帖子...");
    const rawLatestPosts = await db.post.findMany({
      orderBy: { created_at: 'desc' },
      take: 4
    });

    // 转换最新帖子数据格式，确保与前端期望一致
    const latestPosts = rawLatestPosts.map(post => {
      // 生成作者头像颜色和首字母
      const avatarColors = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500', 'bg-pink-500'];
      const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
      const letter = post.author?.charAt(0).toUpperCase() || 'U';
      
      // 检查是否为新帖子 (24小时内)
      const isNew = post.is_new || false;

      return {
        id: post.id,
        title: post.title,
        desc: post.description || '暂无描述',
        author: post.author || '未知作者',
        time: post.created_at ? getRelativeTime(post.created_at) : '未知时间',
        avatar: post.avatar_color || randomColor,
        letter: post.author_letter || letter,
        views: post.views || 0,
        likes: post.likes || 0,
        bookmarks: post.bookmarks || 0,
        isNew
      };
    });

    // C. 获取统计数据
    console.log("4. 获取统计数据...");
    const userCount = await db.user.count();
    const resourceCount = await db.Resource.count();
    
    console.log("5. 数据获取完成，返回结果...");
    console.log("热门资源数量:", hotFiles.length);
    console.log("最新帖子数量:", latestPosts.length);
    
    return {
      success: true,
      data: {
        hotFiles,
        latestPosts,
        stats: { userCount, resourceCount }
      }
    };
  } catch (error) {
    console.error("首页数据获取失败:", error);
    return { success: false, data: null };
  }
}

// 辅助函数：获取相对时间
function getRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (hours < 1) {
    return '刚刚';
  } else if (hours < 24) {
    return `${hours}h前`;
  } else if (days < 7) {
    return `${days}天前`;
  } else {
    return date.toLocaleDateString('zh-CN');
  }
}

// 2. 获取仪表盘数据 (概览、资源列表、钱包记录)
export async function getDashboardData(userId: string) {
  try {
    // A. 资源列表 (该用户发布的所有资源)
    const rawResources = await db.Resource.findMany({
      where: { userId: userId },
      orderBy: { createdAt: 'desc' },
    });

    // 🔥 修复点 2：price 已经是 Int 类型，不需要转换
    const resources = rawResources;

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
    
    const pendingAudit = await db.Resource.count({
      where: { userId: userId, status: "pending" }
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