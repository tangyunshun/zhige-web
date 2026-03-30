import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  try {
    const levels = await prisma.vipLevel.findMany({
      orderBy: { level: "asc" },
    });

    const memberships = await prisma.vipMembership.findMany({
      include: {
        user: {
          select: {
            username: true,
          },
        },
        level: {
          select: {
            name: true,
          },
        },
      },
    });

    const orders = await prisma.vipOrder.findMany({
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    const levelMap = new Map(levels.map(l => [l.id, l]));

    return NextResponse.json({
      success: true,
      data: {
        levels: levels.map((l) => ({
          id: l.id,
          name: l.name,
          level: l.level,
          price: Number(l.price),
          isActive: l.isActive,
        })),
        memberships: memberships.map((m) => ({
          id: m.id,
          username: m.user.username,
          levelName: m.level.name,
          status: m.status,
          startDate: m.startDate,
          endDate: m.endDate,
        })),
        orders: orders.map((o) => {
          const level = levelMap.get(o.levelId);
          return {
            id: o.id,
            username: o.user.username,
            levelName: level?.name || '',
            amount: Number(o.amount),
            status: o.status,
          };
        }),
        counts: {
          levels: levels.length,
          memberships: memberships.length,
          orders: orders.length,
        },
      },
    });
  } catch (error) {
    console.error("检查VIP数据失败:", error);
    return NextResponse.json(
      { error: "检查VIP数据失败", details: String(error) },
      { status: 500 },
    );
  }
}
