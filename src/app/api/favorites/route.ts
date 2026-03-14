import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");

    const where: any = {
      userId: user.id,
    };

    if (type === "resource") {
      where.resourceId = { not: null };
    } else if (type === "post") {
      where.postId = { not: null };
    }

    const favorites = await prisma.favorite.findMany({
      where,
      include: {
        resource: {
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
        },
        post: {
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
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedFavorites = favorites.map((fav) => {
      if (fav.resource) {
        return {
          id: fav.id,
          type: "resource",
          title: fav.resource.title,
          author: fav.resource.user?.userProfile?.nickname || fav.resource.authorName,
          authorId: fav.resource.user?.id,
          authorAvatar: fav.resource.user?.userProfile?.avatar,
          price: Number(fav.resource.price),
          tag: Number(fav.resource.price) > 0 ? "资源库" : "免费",
          tags: fav.resource.tags?.split(",") || [],
          savedAt: fav.createdAt.toISOString(),
          summary: fav.resource.description || "",
          views: fav.resource.views,
          downloads: fav.resource.downloads,
          isStarred: false,
          folderId: "all",
          coverColor: `from-${fav.resource.uiColor === "red" ? "rose" : fav.resource.uiColor === "blue" ? "indigo" : fav.resource.uiColor}-400 to-${fav.resource.uiColor === "red" ? "orange" : fav.resource.uiColor === "blue" ? "purple" : fav.resource.uiColor}-500`,
        };
      } else if (fav.post) {
        return {
          id: fav.id,
          type: "post",
          title: fav.post.title,
          author: fav.post.user?.userProfile?.nickname || fav.post.authorName,
          authorId: fav.post.user?.id,
          authorAvatar: fav.post.user?.userProfile?.avatar,
          price: 0,
          tag: "高赞好贴",
          tags: [],
          savedAt: fav.createdAt.toISOString(),
          summary: fav.post.content || "",
          views: fav.post.views,
          likes: fav.post.likes,
          comments: fav.post.bookmarks,
          isStarred: false,
          folderId: "all",
          coverColor: `from-${fav.post.authorAvatarColor?.replace("bg-", "") || "emerald"}-400 to-${fav.post.authorAvatarColor?.replace("bg-", "") || "teal"}-500`,
        };
      }
      return null;
    }).filter((fav) => fav !== null);

    return NextResponse.json({
      success: true,
      data: formattedFavorites,
    });
  } catch (error) {
    console.error("获取收藏数据失败:", error);
    return NextResponse.json(
      { success: false, message: "获取收藏数据失败" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "收藏ID不能为空" },
        { status: 400 },
      );
    }

    await prisma.favorite.delete({
      where: {
        id,
        userId: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "已取消收藏",
    });
  } catch (error) {
    console.error("取消收藏失败:", error);
    return NextResponse.json(
      { success: false, message: "取消收藏失败" },
      { status: 500 },
    );
  }
}