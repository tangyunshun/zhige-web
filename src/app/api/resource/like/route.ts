import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取资源的点赞状态和点赞数
export async function GET(request: NextRequest) {
  const resourceId = request.nextUrl.searchParams.get("resourceId");
  const userId = request.nextUrl.searchParams.get("userId");

  if (!resourceId) {
    return NextResponse.json({ error: "资源ID不能为空" }, { status: 400 });
  }

  try {
    const resource = await db.resource.findUnique({
      where: { id: parseInt(resourceId) },
      select: { likes: true },
    });

    if (!resource) {
      return NextResponse.json({ error: "资源不存在" }, { status: 404 });
    }

    let isLiked = false;
    if (userId) {
      const likeRecord = await db.resourceLike.findUnique({
        where: {
          resourceId_userId: {
            resourceId: parseInt(resourceId),
            userId,
          },
        },
      });
      isLiked = !!likeRecord;
    }

    return NextResponse.json({
      likes: resource.likes,
      isLiked,
    });
  } catch (error) {
    console.error("获取点赞状态失败:", error);
    return NextResponse.json({ error: "获取点赞状态失败" }, { status: 500 });
  }
}

// 点赞或取消点赞
export async function POST(request: NextRequest) {
  const { resourceId, action } = await request.json();

  // 验证用户身份
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  if (!resourceId) {
    return NextResponse.json({ error: "资源ID不能为空" }, { status: 400 });
  }

  const userId = user.id;

  try {
    const existingLike = await db.resourceLike.findUnique({
      where: {
        resourceId_userId: {
          resourceId,
          userId,
        },
      },
    });

    if (action === "like") {
      if (existingLike) {
        return NextResponse.json({ error: "已经点赞过了" }, { status: 400 });
      }

      // 创建点赞记录并增加点赞数
      await db.$transaction([
        db.resourceLike.create({
          data: {
            resourceId,
            userId,
          },
        }),
        db.resource.update({
          where: { id: resourceId },
          data: { likes: { increment: 1 } },
        }),
      ]);

      return NextResponse.json({ success: true, action: "liked" });
    } else if (action === "unlike") {
      if (!existingLike) {
        return NextResponse.json({ error: "还没有点赞" }, { status: 400 });
      }

      // 删除点赞记录并减少点赞数
      await db.$transaction([
        db.resourceLike.delete({
          where: {
            resourceId_userId: {
              resourceId,
              userId,
            },
          },
        }),
        db.resource.update({
          where: { id: resourceId },
          data: { likes: { decrement: 1 } },
        }),
      ]);

      return NextResponse.json({ success: true, action: "unliked" });
    } else {
      return NextResponse.json({ error: "无效的操作" }, { status: 400 });
    }
  } catch (error) {
    console.error("点赞操作失败:", error);
    return NextResponse.json({ error: "点赞操作失败" }, { status: 500 });
  }
}
