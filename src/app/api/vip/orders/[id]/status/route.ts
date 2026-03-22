import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // 尝试从请求头中获取 token
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    let userId = null;

    // 如果请求头中没有 token，尝试从 cookie 中获取
    if (!token) {
      try {
        const cookieStore = await cookies();
        const cookieToken = cookieStore.get("zhige_token")?.value;
        if (cookieToken) {
          userId = cookieToken.split(":")[0] || cookieToken;
        }
      } catch (error) {
        console.error("获取 cookie 失败:", error);
      }
    } else {
      userId = token.split(":")[0] || token;
    }

    if (!userId) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const { id: orderId } = await params;

    const order = await prisma.vipOrder.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "订单不存在" }, { status: 404 });
    }

    // 获取等级信息
    const level = await prisma.vipLevel.findUnique({
      where: { id: order.levelId },
    });

    // 验证订单归属
    if (order.userId !== userId) {
      return NextResponse.json({ error: "无权查看此订单" }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        amount: Number(order.amount),
        status: order.status,
        paymentType: order.paymentType,
        levelName: level?.name,
        transactionId: order.transactionId,
        createdAt: order.createdAt.toISOString(),
        paidAt: order.paidAt?.toISOString(),
      },
    });
  } catch (error) {
    console.error("获取订单状态失败:", error);
    return NextResponse.json({ error: "获取订单状态失败" }, { status: 500 });
  }
}
