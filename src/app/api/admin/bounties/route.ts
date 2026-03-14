import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json({ error: "无权限访问" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status");
    const keyword = searchParams.get("keyword");

    const where: any = {
      type: "bounty",
    };

    if (status && status !== "all") {
      where.status = status;
    }

    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { authorName: { contains: keyword } },
      ];
    }

    const skip = (page - 1) * limit;

    const [bounties, total] = await Promise.all([
      prisma.post.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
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
          _count: {
            select: {
              bountySubmissions: true,
              comments: true,
            },
          },
        },
      }),
      prisma.post.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: bounties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取悬赏列表失败:", error);
    return NextResponse.json({ error: "获取悬赏列表失败" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json({ error: "无权限访问" }, { status: 403 });
    }

    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const bounty = await prisma.post.update({
      where: { id: parseInt(id) },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      data: bounty,
    });
  } catch (error) {
    console.error("更新悬赏状态失败:", error);
    return NextResponse.json({ error: "更新悬赏状态失败" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    if (user.role !== "super_admin") {
      return NextResponse.json({ error: "只有超级管理员可以删除悬赏" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "缺少悬赏ID" }, { status: 400 });
    }

    await prisma.post.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "悬赏删除成功",
    });
  } catch (error) {
    console.error("删除悬赏失败:", error);
    return NextResponse.json({ error: "删除悬赏失败" }, { status: 500 });
  }
}
