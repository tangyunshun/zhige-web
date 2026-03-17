import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

async function checkVipPermission(user: any): Promise<boolean> {
  const userRoles = user.userRoles?.map((ur: any) => ur.role.roleId) || [];
  return userRoles.includes("super_admin") || userRoles.includes("admin");
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限查看VIP等级" },
        { status: 403 },
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const year = searchParams.get("year");
    const month = searchParams.get("month");

    const levels = await prisma.vipLevel.findMany({
      orderBy: { level: "asc" },
      include: {
        memberships: {
          where: {
            status: { not: "cancelled" }, // 不包括已取消的会员
            ...(year &&
              month && {
                createdAt: {
                  gte: new Date(parseInt(year), parseInt(month) - 1, 1),
                  lte: new Date(parseInt(year), parseInt(month), 0, 23, 59, 59),
                },
              }),
          },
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
      memberCount: level.memberships.length,
      isActive: level.isActive,
    }));

    return NextResponse.json({ levels: formattedLevels });
  } catch (error) {
    console.error("获取VIP等级列表失败:", error);
    return NextResponse.json({ error: "获取VIP等级列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限编辑VIP等级" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { name, level, price, duration, privileges, discount } = body;

    const newLevel = await prisma.vipLevel.create({
      data: {
        name,
        level,
        price,
        duration,
        privileges: JSON.stringify(privileges || []),
        discount: discount || 1.0,
      },
    });

    return NextResponse.json({
      success: true,
      message: "创建成功",
      data: newLevel,
    });
  } catch (error) {
    console.error("创建VIP等级失败:", error);
    return NextResponse.json({ error: "创建VIP等级失败" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限编辑VIP等级" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { id, name, level, price, duration, privileges, discount, isActive } =
      body;

    if (!id) {
      return NextResponse.json({ error: "缺少等级ID" }, { status: 400 });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (level !== undefined) updateData.level = level;
    if (price !== undefined) updateData.price = price;
    if (duration !== undefined) updateData.duration = duration;
    if (privileges !== undefined)
      updateData.privileges = JSON.stringify(privileges);
    if (discount !== undefined) updateData.discount = discount;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updatedLevel = await prisma.vipLevel.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "更新成功",
      data: updatedLevel,
    });
  } catch (error) {
    console.error("更新VIP等级失败:", error);
    return NextResponse.json({ error: "更新VIP等级失败" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkVipPermission(user);
    if (!hasPermission) {
      return NextResponse.json(
        { error: "没有权限删除VIP等级" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "缺少等级ID" }, { status: 400 });
    }

    const memberCount = await prisma.vipMembership.count({
      where: { levelId: parseInt(id) },
    });

    if (memberCount > 0) {
      await prisma.vipLevel.update({
        where: { id: parseInt(id) },
        data: { isActive: false },
      });
      return NextResponse.json({
        success: true,
        message: "该等级下有会员，已设为不可用",
      });
    }

    await prisma.vipLevel.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "删除成功",
    });
  } catch (error) {
    console.error("删除VIP等级失败:", error);
    return NextResponse.json({ error: "删除VIP等级失败" }, { status: 500 });
  }
}
