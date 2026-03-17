import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");

    // 计算一年前的日期
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const [orders, total, levels] = await Promise.all([
      prisma.vipOrder.findMany({
        where: {
          userId: user.id,
          createdAt: {
            gte: oneYearAgo,
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.vipOrder.count({
        where: {
          userId: user.id,
          createdAt: {
            gte: oneYearAgo,
          },
        },
      }),
      prisma.vipLevel.findMany(),
    ]);

    const levelMap = new Map(levels.map((l) => [l.id, l]));

    const formattedOrders = orders.map((order) => {
      const level = levelMap.get(order.levelId);
      return {
        id: order.id,
        levelId: order.levelId,
        levelName: level?.name || "未知等级",
        level: level?.level || 0,
        duration: level?.duration || 0,
        amount: Number(order.amount),
        status: order.status,
        paymentType: order.paymentType,
        transactionId: order.transactionId,
        paidAt: order.paidAt?.toISOString() || null,
        createdAt: order.createdAt.toISOString(),
      };
    });

    return NextResponse.json({
      success: true,
      orders: formattedOrders,
      total,
      totalPages: Math.ceil(total / pageSize),
      currentPage: page,
    });
  } catch (error) {
    console.error("获取VIP订单历史失败:", error);
    return NextResponse.json({ error: "获取VIP订单历史失败" }, { status: 500 });
  }
}
