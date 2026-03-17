import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const levels = await prisma.vipLevel.findMany({
      where: { isActive: true },
      orderBy: { level: "asc" },
      include: {
        _count: {
          select: { memberships: true },
        },
      },
    });

    const formattedLevels = levels.map((level) => ({
      id: level.id,
      name: level.name,
      level: level.level,
      price: Number(level.price),
      duration: level.duration,
      privileges: level.privileges ? JSON.parse(level.privileges) : [],
      discount: Number(level.discount),
      memberCount: level._count.memberships,
      isActive: level.isActive,
    }));

    return NextResponse.json({
      success: true,
      levels: formattedLevels,
    });
  } catch (error) {
    console.error("获取VIP等级失败:", error);
    return NextResponse.json({ error: "获取VIP等级失败" }, { status: 500 });
  }
}
