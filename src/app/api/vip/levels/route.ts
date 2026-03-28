import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // 查询 VIP 等级数据，包含权限关联
    const levels = await prisma.vipLevel.findMany({
      where: { isActive: true },
      orderBy: { level: "asc" },
      include: {
        levelPrivileges: {
          include: {
            permission: true,
          },
        },
        _count: {
          select: { memberships: true },
        },
      },
    });

    console.log("查询到的等级数量:", levels.length);

    const formattedLevels = levels.map((level) => {
      // 从 levelPrivileges 关联表读取权限，包含权限名称和数值
      let privileges: any[] = [];
      if (level.levelPrivileges && level.levelPrivileges.length > 0) {
        privileges = level.levelPrivileges.map((lp) => ({
          name: lp.permission?.name || "未知权限",
          value: lp.value || 0,
        }));
      }
      // 不再兼容旧的 privileges 字段

      return {
        id: level.id,
        name: level.name,
        level: level.level,
        price: Number(level.price),
        duration: level.duration,
        privileges,
        discount: Number(level.discount),
        memberCount: level._count.memberships,
        isActive: level.isActive,
      };
    });

    return NextResponse.json({
      success: true,
      levels: formattedLevels,
    });
  } catch (error) {
    console.error("获取 VIP 等级失败:", error);
    return NextResponse.json({ error: "获取 VIP 等级失败" }, { status: 500 });
  }
}
