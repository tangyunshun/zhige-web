import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");

    const where: any = {
      status: "open",
    };

    if (category && category !== "all") {
      where.type = category;
    }

    const skip = (page - 1) * pageSize;

    const posts = await prisma.post.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            userProfile: {
              select: {
                nickname: true,
                avatar: true,
              },
            },
          },
        },
        comments: {
          take: 3,
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                userProfile: {
                  select: {
                    nickname: true,
                    avatar: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    });

    const totalCount = await prisma.post.count({ where });

    const formattedPosts = posts.map((post) => {
      const authorName = post.user?.userProfile?.nickname || post.authorName;
      const avatar = post.user?.userProfile?.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${post.user?.id || post.authorName}&backgroundColor=b6e3f4`;

      return {
        id: post.id,
        title: post.title,
        content: post.content,
        author: {
          id: post.user?.id || "",
          username: post.user?.username || "",
          avatar: avatar,
          nickname: authorName,
        },
        category: post.type,
        tags: [],
        views: post.views,
        likes: post.likes,
        comments: post.bookmarks,
        bookmarks: post.bookmarks,
        createdAt: post.createdAt.toISOString(),
        commentsList: post.comments.map((comment) => ({
          id: comment.id,
          postId: comment.postId,
          author: {
            id: comment.user?.id || "",
            username: comment.user?.username || "",
            avatar: comment.user?.userProfile?.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${comment.user?.id}&backgroundColor=b6e3f4`,
            nickname: comment.user?.userProfile?.nickname || "",
          },
          content: comment.content,
          likes: 0,
          createdAt: comment.createdAt.toISOString(),
        })),
      };
    });

    return NextResponse.json({
      success: true,
      data: formattedPosts,
      total: totalCount,
      page,
      pageSize,
    });
  } catch (error) {
    console.error("获取社区数据失败:", error);
    return NextResponse.json(
      { success: false, message: "获取社区数据失败" },
      { status: 500 },
    );
  }
}