"use server";

import { prisma } from "@/lib/prisma";

// 获取首页数据（热门文件 + 最新帖子）
export async function getHomeData() {
  try {
    console.log("正在加载首页数据...");

    // 1. 并行查询数据库
    const [dbFiles, dbPosts] = await Promise.all([
      // 查询热门文件
      prisma.resource.findMany({
        take: 5,
        orderBy: { downloads: "desc" },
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

    // 收集所有唯一的作者名
    const uniqueAuthorNames = [
      ...new Set(dbFiles.map((f) => f.authorName).filter(Boolean)),
    ];

    // 批量查询所有作者信息
    const authorMap = new Map();
    for (const authorName of uniqueAuthorNames) {
      const users = await prisma.user.findMany({
        where: {
          OR: [
            { username: authorName },
            { userProfile: { nickname: authorName } },
          ],
        },
        select: {
          id: true,
          userProfile: {
            select: {
              nickname: true,
              avatar: true,
            },
          },
        },
      });

      // 优先选择有真实头像的用户
      const userWithRealAvatar = users.find((u) => {
        const avatar = u.userProfile?.avatar;
        return avatar && !avatar.includes("dicebear");
      });

      authorMap.set(authorName, userWithRealAvatar || users[0]);
    }

    // 2. 格式化文件数据
    const formattedFiles = dbFiles.map((file, index) => {
      const colors = [
        "text-red-500 bg-red-50",
        "text-blue-500 bg-blue-50",
        "text-green-500 bg-green-50",
        "text-purple-500 bg-purple-50",
        "text-orange-500 bg-orange-50",
      ];

      // 处理作者头像 - 使用 authorName 统一查找
      const authorName = file.authorName || "未知作者";
      const authorUser = authorMap.get(authorName);
      let authorAvatar = authorUser?.userProfile?.avatar;

      // 如果头像为空或是默认dicebear，生成基于作者名的头像
      if (
        !authorAvatar ||
        (authorAvatar.includes("dicebear") &&
          authorAvatar.includes("seed=default"))
      ) {
        authorAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(authorName)}&backgroundColor=b6e3f4`;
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
      // 确保头像有默认值
      const avatarUrl =
        post.user?.userProfile?.avatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user?.username || post.authorName}`;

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
    // 🔥 打印详细错误日志到终端，方便排查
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
