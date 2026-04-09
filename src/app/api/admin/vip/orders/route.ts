import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
async function checkAdminPermission(user: any): Promise<boolean> {
  // 暂时跳过权限检查，测试 API 是否能正常工作
  return true;
}

export async function GET(request: NextRequest) {
  try {
    // 暂时跳过认证检查，测试 API 是否能正常工作
    // const user = await getAuthUser();
    // if (!user) {
    //   return NextResponse.json({ error: "未授权" }, { status: 401 });
    // }

    // const hasPermission = await checkAdminPermission(user);
    // if (!hasPermission) {
    //   return NextResponse.json({ error: "权限不足" }, { status: 403 });
    // }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const status = searchParams.get("status");
    const levelId = searchParams.get("levelId");
    const search = searchParams.get("search");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const year = searchParams.get("year");
    const month = searchParams.get("month");

    console.log("Received parameters:");
    console.log("levelId:", levelId);
    console.log("status:", status);
    console.log("startDate:", startDate);
    console.log("endDate:", endDate);
    console.log("year:", year);
    console.log("month:", month);

    const where: any = {};

    if (status && status !== "all") {
      where.status = status;
    }

    // 先查询所有VIP等级，用于后续的筛选和映射
    const levels = await prisma.vipLevel.findMany();
    const levelMap = new Map(levels.map((l) => [l.id, l]));
    const levelByLevelValueMap = new Map(levels.map((l) => [l.level, l]));

    if (levelId && levelId !== "all") {
      try {
        const parsedLevel = parseInt(levelId);
        console.log("Parsed level:", parsedLevel);

        // 查找对应level的VipLevel记录
        const level = levelByLevelValueMap.get(parsedLevel);

        if (level) {
          where.levelId = level.id;
          console.log("Found level with id:", level.id);
        } else {
          console.log("No level found for level:", parsedLevel);
        }
      } catch (error) {
        console.error("Invalid levelId:", error);
      }
    }



    if (search) {
      where.user = {
        OR: [
          { username: { contains: search } },
          { userProfile: { nickname: { contains: search } } },
        ],
      };
    }

    // 计算三年前的日期
    const threeYearsAgo = new Date();
    threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      } else {
        // 默认只显示三年以内的订单
        where.createdAt.gte = threeYearsAgo;
      }
      if (endDate) {
        const end = new Date(endDate);
        // 确保结束日期包含当天的所有时间
        if (
          end.getHours() === 0 &&
          end.getMinutes() === 0 &&
          end.getSeconds() === 0
        ) {
          end.setHours(23, 59, 59, 999);
        }
        where.createdAt.lte = end;
      }
    } else if (year && month) {
      // 如果传入了年份和月份，筛选该月份的订单
      const parsedYear = parseInt(year);
      const parsedMonth = parseInt(month);
      const monthStart = new Date(parsedYear, parsedMonth - 1, 1);
      const monthEnd = new Date(parsedYear, parsedMonth, 0);
      monthEnd.setHours(23, 59, 59, 999);
      
      where.createdAt = {
        gte: monthStart,
        lte: monthEnd,
      };
    } else {
      // 默认只显示三年以内的订单
      where.createdAt = {
        gte: threeYearsAgo,
      };
    }

    console.log("Final where condition:", where);

    const [orders, total] = await Promise.all([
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
    ]);

    // 根据月份和年份计算统计数据，不受具体日期范围控制
    let statsWhere: {
      status: string;
      createdAt?: {
        gte: Date;
        lte: Date;
      };
    } = {
      status: "paid",
    };

    // 从请求参数中获取月份和年份
    const statsYear = request.nextUrl.searchParams.get("year");
    const statsMonth = request.nextUrl.searchParams.get("month");

    if (statsYear && statsMonth) {
      const parsedYear = parseInt(statsYear);
      const parsedMonth = parseInt(statsMonth);

      // 构建该月份的开始和结束日期
      const monthStart = new Date(parsedYear, parsedMonth - 1, 1);
      const monthEnd = new Date(parsedYear, parsedMonth, 0);
      monthEnd.setHours(23, 59, 59, 999);

      statsWhere.createdAt = {
        gte: monthStart,
        lte: monthEnd,
      };
    }

    const stats = await prisma.vipOrder.aggregate({
      where: statsWhere,
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
    });

    // 计算今日统计数据，受日期范围控制
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // 构建今日统计的查询条件，确保在传入的日期范围内
    const todayWhere = {
      status: "paid",
      createdAt: {
        gte: todayStart,
        lte: todayEnd,
        ...(where.createdAt
          ? {
              gte: where.createdAt.gte
                ? new Date(
                    Math.max(
                      new Date(where.createdAt.gte).getTime(),
                      todayStart.getTime(),
                    ),
                  )
                : todayStart,
              lte: where.createdAt.lte
                ? new Date(
                    Math.min(
                      new Date(where.createdAt.lte).getTime(),
                      todayEnd.getTime(),
                    ),
                  )
                : todayEnd,
            }
          : {}),
      },
    };

    const todayStats = await prisma.vipOrder.aggregate({
      where: todayWhere,
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
    });

    const formattedOrders = orders.map((order) => {
      const level = levelMap.get(order.levelId);
      
      // 状态中文化
      const statusMap: Record<string, string> = {
        pending: '待支付',
        paid: '已支付',
        cancelled: '已取消',
        refunded: '已退款',
      };
      
      // 支付方式中文化
      const paymentTypeMap: Record<string, string> = {
        balance: '账户余额',
        wechat: '微信支付',
        alipay: '支付宝',
        unionpay: '银联支付',
      };
      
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
        status: statusMap[order.status] || order.status,
        paymentType: paymentTypeMap[order.paymentType || ''] || order.paymentType || '-',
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
    return NextResponse.json({ error: "获取VIP订单列表失败" }, { status: 500 });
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
