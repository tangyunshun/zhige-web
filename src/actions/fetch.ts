"use server";

import { prisma } from "@/lib/prisma";

export async function getHomeData() {
  try {
    // ==========================================
    // 3. 获取真实数据返回前端
    // ==========================================

    // 获取热门资源 (通过 userId 关联查询用户信息)
    const hotResources = await prisma.resource.findMany({
      orderBy: { downloads: "desc" },
      take: 4,
      include: {
        user: {
          select: {
            id: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // 获取最新帖子 (通过 userId 关联查询用户信息)
    let latestPosts: any[] = [];
    try {
      const rawPosts = await prisma.post.findMany({
        orderBy: { createdAt: "desc" },
        take: 4,
        include: {
          user: {
            select: {
              id: true,
              userProfile: {
                select: {
                  nickname: true,
                  avatar: true,
                },
              },
            },
          },
        },
      });

      // 格式化帖子数据
      latestPosts = rawPosts.map((p, i) => ({
        id: p.id,
        title: p.title,
        desc: p.content || "暂无描述",
        author: p.user?.userProfile?.nickname || p.authorName,
        authorId: p.user?.id,
        views: p.views,
        likes: p.likes,
        bookmarks: p.bookmarks || 0,
        bountyAmount: Number(p.bountyAmount),
        time: "刚刚",
        avatar:
          p.user?.userProfile?.avatar ||
          p.authorAvatarColor ||
          (i % 2 === 0 ? "bg-blue-500" : "bg-purple-500"),
        letter: (p.user?.userProfile?.nickname || p.authorName || "U").charAt(
          0,
        ),
      }));
    } catch (e) {
      console.error("Post fetch error:", e);
    }

    // 格式化资源数据
    const hotFiles = hotResources.map((f) => ({
      id: f.id,
      title: f.title,
      author: f.user?.userProfile?.nickname || f.authorName,
      authorId: f.user?.id,
      authorAvatar: f.user?.userProfile?.avatar,
      size: f.fileSize,
      price: Number(f.price),
      views: f.views,
      downloads: f.downloads,
      purchases: f.purchases,
      tag: Number(f.price) > 0 ? "热门付费" : "免费精选",
      color:
        Number(f.price) > 0
          ? "bg-orange-100 text-orange-600"
          : "bg-emerald-100 text-emerald-600",
    }));

    // 获取快闪秒杀数据 (通过 userId 关联查询用户信息)
    const flashSaleResources = await prisma.resource.findMany({
      where: { isFlashSale: true },
      orderBy: { createdAt: "desc" },
      take: 2,
      include: {
        user: {
          select: {
            id: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // 格式化快闪秒杀数据
    const flashSaleItems = flashSaleResources.map((f) => ({
      id: f.id,
      title: f.title,
      author: f.user?.userProfile?.nickname || f.authorName,
      authorId: f.user?.id,
      authorAvatar: f.user?.userProfile?.avatar,
      oldPrice: `${Number(f.price)} 积分`,
      price: `${Number(f.price)} 积分`,
      reads: `${Math.floor(f.views / 1000)}k`,
      tag: f.tags?.split(",").find((tag) => tag.includes("首发")) || "首发",
      type: f.fileType,
      color:
        f.uiColor === "red"
          ? "from-rose-500 to-orange-500"
          : "from-blue-500 to-indigo-500",
    }));

    // 获取悬赏大盘数据 (通过 userId 关联查询用户信息)
    const bountyPosts = await prisma.post.findMany({
      where: { type: "bounty", status: "open" },
      orderBy: { createdAt: "desc" },
      take: 2,
      include: {
        user: {
          select: {
            id: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // 格式化悬赏大盘数据
    const bountyFeeds = bountyPosts.map((p) => ({
      id: p.id,
      user: p.user?.userProfile?.nickname || p.authorName,
      userId: p.user?.id,
      avatar: p.user?.userProfile?.avatar || p.authorAvatarColor || "bg-slate-300",
      request: p.title,
      bounty:
        p.bountyCurrency === "fiat"
          ? `¥${Number(p.bountyAmount)}`
          : `${Number(p.bountyAmount)}积分`,
      joined: p.bountyJoined,
    }));

    // 统计数据
    const stats = {
      userCount: await prisma.user.count().catch(() => 0),
      resourceCount: await prisma.resource.count().catch(() => 0),
      downloadCount: await prisma.downloadRecord.count().catch(() => 0),
    };

    return {
      success: true,
      data: { hotFiles, latestPosts, flashSaleItems, bountyFeeds, stats },
    };
  } catch (error) {
    console.error("❌ 数据获取严重错误:", error);
    // 返回空结构，防止页面白屏
    return {
      success: false,
      data: {
        hotFiles: [],
        latestPosts: [],
        flashSaleItems: [],
        bountyFeeds: [],
        stats: { userCount: 0, resourceCount: 0, downloadCount: 0 },
      },
    };
  }
}
