"use server";

import { prisma } from "@/lib/prisma";

// 获取首页数据（热门文件 + 最新帖子）
export async function getHomeData() {
  try {
    console.log("正在加载首页数据...");

    // 1. 并行查询数据库 - 通过userId关联查询用户信息
    const [dbFiles, dbPosts] = await Promise.all([
      // 查询热门文件 - 包含用户信息
      prisma.resource.findMany({
        take: 5,
        orderBy: { downloads: "desc" },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              userProfile: { select: { nickname: true, avatar: true, ageRange: true, location: true } },
            },
          },
        },
      }),
      // 查询最新帖子
      prisma.post.findMany({
        take: 4,
        orderBy: { createdAt: "desc" },
        include: {
          user: { include: { userProfile: true } },
        },
      }),
    ]);

    // 2. 格式化文件数据 - 通过userId获取用户信息
    const formattedFiles = dbFiles.map((file, index) => {
      const colors = [
        "text-red-500 bg-red-50",
        "text-blue-500 bg-blue-50",
        "text-green-500 bg-green-50",
        "text-purple-500 bg-purple-50",
        "text-orange-500 bg-orange-50",
      ];

      // 通过userId关联获取用户信息
      const authorUser = file.user;
      const authorName = authorUser?.userProfile?.nickname || authorUser?.username || file.authorName || "未知作者";
      let authorAvatar = authorUser?.userProfile?.avatar;

      // 如果头像为空，生成基于用户ID的默认头像
      if (!authorAvatar) {
        const seed = authorUser?.id || file.authorName || "default";
        authorAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4`;
      }

      return {
        id: file.id,
        title: file.title,
        size: file.fileSize || "未知",
        price: Number(file.price),
        views: Number(file.views) || 0,
        downloads: Number(file.downloads) || 0,
        purchases: file.purchases || 0,
        ext: file.fileType || "FILE",
        tag: index < 2 ? "🔥 热销" : "⭐ 推荐",
        color: colors[index % colors.length],
        author: authorName,
        authorAvatar: authorAvatar,
      };
    });

    // 3. 格式化帖子数据
    const formattedPosts = dbPosts.map((post) => {
      const authorName =
        post.user?.userProfile?.nickname || post.authorName || "匿名用户";
      // 确保头像有默认值 - 优先使用用户ID作为seed
      const avatarUrl =
        post.user?.userProfile?.avatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user?.id || post.authorName}`;

      return {
        id: post.id,
        title: post.title,
        desc: post.content ? post.content.substring(0, 50) + "..." : "",
        author: authorName,
        time: new Date(post.createdAt).toLocaleDateString("zh-CN", {
          timeZone: "Asia/Shanghai",
        }),
        avatar: avatarUrl, // 使用真实头像
        letter: authorName.charAt(0).toUpperCase(),
        views: post.views,
        likes: post.likes,
        isNew: Date.now() - new Date(post.createdAt).getTime() < 86400000,
      };
    });

    return {
      success: true,
      data: {
        hotFiles: formattedFiles,
        latestPosts: formattedPosts,
        flashSaleItems: [],
        bountyFeeds: [],
      },
    };
  } catch (error) {
    console.error("❌ 首页数据加载失败详情:", error);
    return {
      success: false,
      data: {
        hotFiles: [],
        latestPosts: [],
        flashSaleItems: [],
        bountyFeeds: [],
      },
      error: String(error),
    };
  }
}
