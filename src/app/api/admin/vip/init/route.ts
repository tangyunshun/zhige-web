import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
async function checkAdminPermission(user: any): Promise<boolean> {
  const userRoles = user.userRoles?.map((ur: any) => ur.role.roleId) || [];
  return userRoles.includes("super_admin") || userRoles.includes("admin");
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkAdminPermission(user);
    if (!hasPermission) {
      return NextResponse.json({ error: "权限不足" }, { status: 403 });
    }

    const body = await request.json();
    const { action } = body;

    if (action === "init-levels" || action === "init-all") {
      const existingLevels = await prisma.vipLevel.count();

      if (existingLevels > 0) {
        if (action === "init-all") {
          return NextResponse.json({
            success: true,
            message: "VIP等级数据已存在",
            levels: { success: true, count: existingLevels, exists: true },
          });
        }
        return NextResponse.json({
          success: true,
          message: "VIP等级数据已存在",
          count: existingLevels,
        });
      }

      const levels = await prisma.$transaction([
        prisma.vipLevel.create({
          data: {
            level: 1,
            name: "青铜会员",
            price: 29.9,
            duration: 30,
            privileges: JSON.stringify([
              "下载加速",
              "免广告",
              "基础资源库访问",
              "专属客服",
            ]),
            discount: 0.95,
            isActive: true,
          },
        }),
        prisma.vipLevel.create({
          data: {
            level: 2,
            name: "白银会员",
            price: 59.9,
            duration: 90,
            privileges: JSON.stringify([
              "下载加速",
              "免广告",
              "高级资源库访问",
              "专属客服",
              "资源预览",
              "优先审核",
            ]),
            discount: 0.9,
            isActive: true,
          },
        }),
        prisma.vipLevel.create({
          data: {
            level: 3,
            name: "黄金会员",
            price: 99.9,
            duration: 180,
            privileges: JSON.stringify([
              "下载加速",
              "免广告",
              "全部资源库访问",
              "专属客服",
              "资源预览",
              "优先审核",
              "创作收益提升",
              "专属活动",
            ]),
            discount: 0.85,
            isActive: true,
          },
        }),
      ]);

      if (action === "init-all") {
        return NextResponse.json({
          success: true,
          message: "VIP等级初始化成功",
          levels: {
            success: true,
            count: levels.length,
            data: levels.map((l) => ({ id: l.id, name: l.name, level: l.level })),
          },
        });
      }

      return NextResponse.json({
        success: true,
        message: "VIP等级初始化成功",
        count: levels.length,
        levels: levels.map((l) => ({
          id: l.id,
          name: l.name,
          level: l.level,
        })),
      });
    }

    return NextResponse.json({ error: "无效的操作" }, { status: 400 });
  } catch (error) {
    console.error("VIP数据初始化失败:", error);
    return NextResponse.json(
      { error: "VIP数据初始化失败", details: String(error) },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkAdminPermission(user);
    if (!hasPermission) {
      return NextResponse.json({ error: "权限不足" }, { status: 403 });
    }

    const [levelsCount, membershipsCount, ordersCount] = await Promise.all([
      prisma.vipLevel.count(),
      prisma.vipMembership.count(),
      prisma.vipOrder.count(),
    ]);

    const levels = await prisma.vipLevel.findMany({
      orderBy: { level: "asc" },
      include: {
        _count: {
          select: { memberships: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        levels: levelsCount,
        memberships: membershipsCount,
        orders: ordersCount,
        levelsDetail: levels.map((l) => ({
          id: l.id,
          name: l.name,
          level: l.level,
          price: Number(l.price),
          duration: l.duration,
          memberCount: l._count.memberships,
          isActive: l.isActive,
        })),
      },
    });
  } catch (error) {
    console.error("获取VIP数据状态失败:", error);
    return NextResponse.json(
      { error: "获取VIP数据状态失败" },
      { status: 500 },
    );
  }
}
