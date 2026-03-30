import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // 查询 VIP 等级数据，包含特权关联
    const levels = await prisma.vipLevel.findMany({
      where: { isActive: true },
      orderBy: { level: "asc" },
      include: {
        levelPrivileges: true,
        _count: {
          select: { memberships: true },
        },
      },
    });

    console.log("查询到的等级数量:", levels.length);

    // 获取所有 VIP 特权数据
    const allPrivileges = await prisma.vipPrivilege.findMany({
      where: { isActive: true },
    });
    const privilegeMap = new Map(allPrivileges.map((p) => [p.id, p]));

    const formattedLevels = levels.map((level) => {
      // 从 levelPrivileges 关联表读取特权，包含特权名称和数值
      let privileges: any[] = [];
      if (level.levelPrivileges && level.levelPrivileges.length > 0) {
        privileges = level.levelPrivileges
          .map((lp) => {
            const privilege = lp.privilegeId ? privilegeMap.get(lp.privilegeId) : null;
            return {
              name: privilege?.name || "未知特权",
              value: lp.value || 0,
            };
          })
          .filter((p) => p.name !== "未知特权");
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
