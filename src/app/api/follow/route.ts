import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST - 关注用户
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { followerId, followingId } = body;

    if (!followerId || !followingId) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }

    if (followerId === followingId) {
      return NextResponse.json(
        { error: "不能关注自己" },
        { status: 400 }
      );
    }

    // 检查是否已关注
    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });

    if (existingFollow) {
      return NextResponse.json(
        { error: "已关注该用户" },
        { status: 400 }
      );
    }

    // 创建关注记录
    await prisma.follow.create({
      data: {
        followerId,
        followingId,
      },
    });

    // 获取最新的粉丝数
    const followersCount = await prisma.follow.count({
      where: {
        followingId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "关注成功",
      followersCount,
    });
  } catch (error) {
    console.error("关注失败:", error);
    return NextResponse.json(
      { error: "关注失败" },
      { status: 500 }
    );
  }
}

// DELETE - 取消关注
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const followerId = searchParams.get("followerId");
    const followingId = searchParams.get("followingId");

    if (!followerId || !followingId) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }

    // 删除关注记录
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });

    // 获取最新的粉丝数
    const followersCount = await prisma.follow.count({
      where: {
        followingId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "取消关注成功",
      followersCount,
    });
  } catch (error) {
    console.error("取消关注失败:", error);
    return NextResponse.json(
      { error: "取消关注失败" },
      { status: 500 }
    );
  }
}
