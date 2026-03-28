import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    console.log("=== /api/home 开始执行 ===");

    // 获取热门资源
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

    console.log("热门资源获取成功:", hotResources.length);

    // 获取最新帖子
    let latestPosts: any[] = [];
    try {
      console.log("开始获取最新帖子...");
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

      console.log("帖子获取成功:", rawPosts.length);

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
        letter: (p.user?.userProfile?.nickname || p.authorName || "U").charAt(0),
      }));

      console.log("帖子格式化完成");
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

    console.log("热门文件格式化完成:", hotFiles.length);

    // 统计数据
    const stats = {
      userCount: await prisma.user.count().catch(() => 0),
      resourceCount: await prisma.resource.count().catch(() => 0),
      downloadCount: await prisma.downloadRecord.count().catch(() => 0),
    };

    const result = {
      success: true,
      data: {
        hotFiles,
        latestPosts,
        flashSaleItems: [],
        bountyFeeds: [],
        stats,
      },
    };

    console.log("返回结果:", result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("❌ 数据获取严重错误:", error);
    return NextResponse.json({
      success: false,
      data: {
        hotFiles: [],
        latestPosts: [],
        flashSaleItems: [],
        bountyFeeds: [],
        stats: { userCount: 0, resourceCount: 0, downloadCount: 0 },
      },
    }, { status: 500 });
  }
}
