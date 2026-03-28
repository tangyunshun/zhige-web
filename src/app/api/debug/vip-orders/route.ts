import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // 查询所有订单
    const orders = await prisma.vipOrder.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    // 按状态分组统计
    const statusCount: Record<string, number> = {};
    orders.forEach((order) => {
      const status = order.status;
      statusCount[status] = (statusCount[status] || 0) + 1;
    });

    return NextResponse.json({
      success: true,
      total: orders.length,
      statusCount,
      orders: orders.map((o) => ({
        id: o.id,
        userId: o.userId,
        levelId: o.levelId,
        status: o.status,
        amount: Number(o.amount),
        createdAt: o.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("查询订单失败:", error);
    return NextResponse.json(
      { error: "查询失败", details: String(error) },
      { status: 500 }
    );
  }
}
