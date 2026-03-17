import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const type = searchParams.get("type") || "";

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    const [posts, total] = await Promise.all([
      db.post.findMany({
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
                  level: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.post.count({ where }),
    ]);

    const formattedPosts = posts.map((post) => ({
      id: post.id,
      title: post.title,
      content: post.content,
      type: post.type,
      status: post.status,
      views: post.views || 0,
      likes: post.likes || 0,
      bookmarks: post.bookmarks || 0,
      createdAt: formatTimeAgo(post.createdAt),
      updatedAt: formatTimeAgo(post.updatedAt),
      deadline: post.deadline,
      author: post.user ? {
        id: post.user.id,
        username: post.user.username,
        nickname: post.user.userProfile?.nickname || post.user.username,
        avatar: post.user.userProfile?.avatar,
        level: post.user.userProfile?.level || 1,
      } : {
        id: "",
        username: post.authorName,
        nickname: post.authorName,
        avatar: null,
        level: 1,
      },
    }));

    return NextResponse.json({
      success: true,
      data: {
        posts: formattedPosts,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取内容列表失败:", error);
    return NextResponse.json(
      { success: false, message: "获取内容列表失败" },
      { status: 500 },
    );
  }
}

function formatTimeAgo(date: Date | string): string {
  const now = Date.now();
  const time = new Date(date).getTime();
  const diff = now - time;

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const month = 30 * day;
  const year = 365 * day;

  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)}分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)}小时前`;
  if (diff < month) return `${Math.floor(diff / day)}天前`;
  if (diff < year) return `${Math.floor(diff / month)}个月前`;
  return `${Math.floor(diff / year)}年前`;
}
