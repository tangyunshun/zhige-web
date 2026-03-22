import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: purchaseId } = await params;

    if (!purchaseId) {
      return NextResponse.json(
        { success: false, error: "缺少购买记录ID" },
        { status: 400 }
      );
    }

    const purchase = await prisma.purchase.findUnique({
      where: { id: purchaseId },
      include: { user: true },
    });

    if (!purchase) {
      return NextResponse.json(
        { success: false, error: "购买记录不存在" },
        { status: 404 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.purchase.delete({
        where: { id: purchaseId },
      });

      await tx.userProfile.update({
        where: { userId: purchase.userId },
        data: {
          points: {
            increment: purchase.cost,
          },
        },
      });

      await tx.resource.update({
        where: { id: purchase.resourceId },
        data: {
          purchases: {
            decrement: 1,
          },
          totalRevenue: {
            decrement: purchase.cost,
          },
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "退款成功",
    });
  } catch (error) {
    console.error("退款失败:", error);
    return NextResponse.json(
      { success: false, error: "退款失败" },
      { status: 500 }
    );
  }
}
