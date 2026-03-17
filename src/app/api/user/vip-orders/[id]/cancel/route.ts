import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

// 取消VIP订单
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证用户身份
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ error: "无效的token" }, { status: 401 });
    }

    const userId = payload.userId as number;
    const orderId = params.id;

    // 查找订单
    const order = await prisma.vipOrder.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "订单不存在" }, { status: 404 });
    }

    // 验证订单归属
    if (order.userId !== userId) {
      return NextResponse.json({ error: "无权操作此订单" }, { status: 403 });
    }

    // 只能取消待支付的订单
    if (order.status !== "pending") {
      return NextResponse.json(
        { error: "只能取消待支付的订单" },
        { status: 400 }
      );
    }

    // 更新订单状态为已取消
    await prisma.vipOrder.update({
      where: { id: orderId },
      data: {
        status: "cancelled",
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "订单已取消",
    });
  } catch (error) {
    console.error("取消订单失败:", error);
    return NextResponse.json({ error: "取消订单失败" }, { status: 500 });
  }
}
