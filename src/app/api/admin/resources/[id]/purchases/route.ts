import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { success: false, error: "无效的资源ID" },
        { status: 400 }
      );
    }

    const purchases = await prisma.purchase.findMany({
      where: { resourceId: id },
      orderBy: { createdAt: "desc" },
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
      },
    });

    const serializedPurchases = purchases.map((purchase) => ({
      ...purchase,
      cost: Number(purchase.cost),
      createdAt: purchase.createdAt.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: {
        list: serializedPurchases,
        total: serializedPurchases.length,
      },
    });
  } catch (error) {
    console.error("获取购买记录失败:", error);
    return NextResponse.json(
      { success: false, error: "获取购买记录失败" },
      { status: 500 }
    );
  }
}
