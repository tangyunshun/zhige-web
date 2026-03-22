import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取权限审计日志
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      return NextResponse.json(
        { success: false, error: "权限不足" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const action = searchParams.get("action");
    const userId = searchParams.get("userId");
    const roleId = searchParams.get("roleId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {};

    if (action) {
      where.action = action;
    }

    if (userId) {
      where.userId = userId;
    }

    if (roleId) {
      where.roleId = roleId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    const [logs, total] = await Promise.all([
      db.permissionLog.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      }),
      db.permissionLog.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        logs,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      },
    });
  } catch (error) {
    console.error("获取权限审计日志失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限审计日志失败" },
      { status: 500 }
    );
  }
}

// 获取审计统计信息
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      return NextResponse.json(
        { success: false, error: "权限不足" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { startDate, endDate } = body;

    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) {
        dateFilter.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        dateFilter.createdAt.lte = new Date(endDate);
      }
    }

    // 获取各类操作的统计
    const [
      totalLogs,
      actionStats,
      topUsers,
      topRoles,
      dailyStats,
    ] = await Promise.all([
      // 总日志数
      db.permissionLog.count({ where: dateFilter }),

      // 按操作类型统计
      db.permissionLog.groupBy({
        by: ['action'],
        where: dateFilter,
        _count: {
          action: true,
        },
        orderBy: {
          _count: {
            action: 'desc',
          },
        },
      }),

      // 最活跃的用户
      db.permissionLog.groupBy({
        by: ['userId'],
        where: dateFilter,
        _count: {
          userId: true,
        },
        orderBy: {
          _count: {
            userId: 'desc',
          },
        },
        take: 10,
      }),

      // 最常被操作的角色
      db.permissionLog.groupBy({
        by: ['roleId'],
        where: {
          ...dateFilter,
          roleId: {
            not: null,
          },
        },
        _count: {
          roleId: true,
        },
        orderBy: {
          _count: {
            roleId: 'desc',
          },
        },
        take: 10,
      }),

      // 每日统计
      db.$queryRaw`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as count
        FROM permission_log
        WHERE ${startDate ? `created_at >= ${startDate}` : '1=1'}
          AND ${endDate ? `created_at <= ${endDate}` : '1=1'}
        GROUP BY DATE(created_at)
        ORDER BY date DESC
        LIMIT 30
      `,
    ]);

    // 获取用户信息
    const userIds = topUsers.map(u => u.userId);
    const users = await db.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
      select: {
        id: true,
        username: true,
      },
    });

    const userMap = new Map(users.map(u => [u.id, u]));

    // 获取角色信息
    const roleIds = topRoles.map(r => r.roleId).filter(Boolean) as string[];
    const roles = await db.roleConfig.findMany({
      where: {
        roleId: {
          in: roleIds,
        },
      },
      select: {
        roleId: true,
        name: true,
      },
    });

    const roleMap = new Map(roles.map(r => [r.roleId, r]));

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalLogs,
          uniqueActions: actionStats.length,
          uniqueUsers: topUsers.length,
        },
        actionStats: actionStats.map(stat => ({
          action: stat.action,
          count: stat._count.action,
        })),
        topUsers: topUsers.map(stat => ({
          userId: stat.userId,
          count: stat._count.userId,
          user: userMap.get(stat.userId),
        })),
        topRoles: topRoles.map(stat => ({
          roleId: stat.roleId,
          count: stat._count.roleId,
          role: stat.roleId ? roleMap.get(stat.roleId) : null,
        })),
        dailyStats,
      },
    });
  } catch (error) {
    console.error("获取审计统计信息失败:", error);
    return NextResponse.json(
      { success: false, error: "获取审计统计信息失败" },
      { status: 500 }
    );
  }
}
