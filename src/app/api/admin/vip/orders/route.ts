import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

async function checkAdminPermission(user: any): Promise<boolean> {
  const userRoles = user.userRoles?.map((ur: any) => ur.role.roleId) || [];
  return userRoles.includes("super_admin") || userRoles.includes("admin");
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

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const status = searchParams.get("status");
    const levelId = searchParams.get("levelId");
    const paymentType = searchParams.get("paymentType");
    const search = searchParams.get("search");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {};

    if (status && status !== "all") {
      where.status = status;
    }

    if (levelId && levelId !== "all") {
      where.levelId = parseInt(levelId);
    }

    if (paymentType && paymentType !== "all") {
      where.paymentType = paymentType;
    }

    if (search) {
      where.user = {
        OR: [
          { username: { contains: search } },
          { userProfile: { nickname: { contains: search } } },
        ],
      };
    }

    // 计算一年前的日期
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      } else {
        // 默认只显示一年以内的订单
        where.createdAt.gte = oneYearAgo;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    } else {
      // 默认只显示一年以内的订单
      where.createdAt = {
        gte: oneYearAgo,
      };
    }

    const [orders, total, levels] = await Promise.all([
      prisma.vipOrder.findMany({
        where,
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
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.vipOrder.count({ where }),
      prisma.vipLevel.findMany(),
    ]);

    const levelMap = new Map(levels.map((l) => [l.id, l]));

    const stats = await prisma.vipOrder.aggregate({
      where: { status: "paid" },
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
    });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayStats = await prisma.vipOrder.aggregate({
      where: {
        status: "paid",
        createdAt: { gte: todayStart },
      },
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
    });

    const formattedOrders = orders.map((order) => {
      const level = levelMap.get(order.levelId);
      return {
        id: order.id,
        userId: order.userId,
        username: order.user.username,
        nickname: order.user.userProfile?.nickname || order.user.username,
        avatar: order.user.userProfile?.avatar,
        levelId: order.levelId,
        levelName: level?.name || "未知等级",
        level: level?.level || 0,
        amount: Number(order.amount),
        status: order.status,
        paymentType: order.paymentType,
        transactionId: order.transactionId,
        paidAt: order.paidAt?.toISOString() || null,
        createdAt: order.createdAt.toISOString(),
      };
    });

    return NextResponse.json({
      success: true,
      orders: formattedOrders,
      total,
      totalPages: Math.ceil(total / pageSize),
      currentPage: page,
      stats: {
        totalAmount: Number(stats._sum.amount || 0),
        totalOrders: stats._count.id,
        todayAmount: Number(todayStats._sum.amount || 0),
        todayOrders: todayStats._count.id,
      },
    });
  } catch (error) {
    console.error("获取VIP订单列表失败:", error);
    return NextResponse.json(
      { error: "获取VIP订单列表失败" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const hasPermission = await checkAdminPermission(user);
    if (!hasPermission) {
      return NextResponse.json({ error: "权限不足" }, { status: 403 });
    }

    const { orderIds, action, data } = await request.json();

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return NextResponse.json({ error: "请选择订单" }, { status: 400 });
    }

    if (action === "refund") {
      const updatedOrders = await prisma.vipOrder.updateMany({
        where: { id: { in: orderIds } },
        data: { status: "refunded" },
      });

      return NextResponse.json({
        success: true,
        message: `已成功退款 ${updatedOrders.count} 个订单`,
      });
    }

    return NextResponse.json({ error: "未知操作" }, { status: 400 });
  } catch (error) {
    console.error("批量操作订单失败:", error);
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}
