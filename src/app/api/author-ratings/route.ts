import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 获取作者的评分信息
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const authorId = searchParams.get("authorId");
    const userId = searchParams.get("userId");

    if (!authorId) {
      return NextResponse.json(
        { error: "缺少作者ID" },
        { status: 400 }
      );
    }

    // 获取该作者的平均评分和评分人数
    const ratings = await prisma.authorRating.findMany({
      where: { authorId },
    });

    const averageRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length
      : 0;

    // 检查当前用户是否已评分
    let userRating = null;
    if (userId) {
      const userRatingRecord = await prisma.authorRating.findUnique({
        where: {
          authorId_userId: {
            authorId,
            userId,
          },
        },
      });
      userRating = userRatingRecord?.score || null;
    }

    return NextResponse.json({
      averageRating: Number(averageRating.toFixed(1)),
      totalRatings: ratings.length,
      userRating,
    });
  } catch (error) {
    console.error("获取作者评分失败:", error);
    return NextResponse.json(
      { error: "获取作者评分失败" },
      { status: 500 }
    );
  }
}

// 提交作者评分
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { authorId, userId, score } = body;

    if (!authorId || !userId || score === undefined) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }

    if (score < 1 || score > 5) {
      return NextResponse.json(
        { error: "评分必须在1-5之间" },
        { status: 400 }
      );
    }

    // 使用 upsert 创建或更新评分
    const rating = await prisma.authorRating.upsert({
      where: {
        authorId_userId: {
          authorId,
          userId,
        },
      },
      update: {
        score,
      },
      create: {
        authorId,
        userId,
        score,
      },
    });

    return NextResponse.json({
      success: true,
      rating,
    });
  } catch (error) {
    console.error("提交作者评分失败:", error);
    return NextResponse.json(
      { error: "提交作者评分失败" },
      { status: 500 }
    );
  }
}
