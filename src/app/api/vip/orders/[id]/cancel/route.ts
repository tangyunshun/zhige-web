import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: orderId } = await params;

    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const order = await prisma.vipOrder.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "订单不存在" }, { status: 404 });
    }

    // 验证订单归属
    if (order.userId !== user.id) {
      return NextResponse.json({ error: "无权操作此订单" }, { status: 403 });
    }

    // 只有待支付的订单可以取消
    if (order.status !== "pending") {
      return NextResponse.json(
        { error: "只能取消待支付的订单" },
        { status: 400 },
      );
    }

    // 更新订单状态为已取消
    await prisma.vipOrder.update({
      where: { id: orderId },
      data: {
        status: "cancelled",
      },
    });

    return NextResponse.json({
      success: true,
      message: "订单已成功取消",
      order: {
        id: orderId,
        status: "cancelled",
      },
    });
  } catch (error) {
    console.error("取消订单失败:", error);
    return NextResponse.json({ 
      error: "取消订单失败", 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
