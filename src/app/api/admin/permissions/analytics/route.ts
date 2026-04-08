import { NextRequest, NextResponse } from "next/server";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const permissionResult = await requireAnyPermission([
      PERMISSIONS.PERMISSION.LIST,
      PERMISSIONS.ADMIN.ACCESS,
    ]);

    if (!permissionResult.authorized) {
      return NextResponse.json(
        { success: false, error: permissionResult.error },
        { status: permissionResult.status },
      );
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "30d";

    // 计算时间范围
    const now = new Date();
    let startDate = new Date();
    if (period === "7d") {
      startDate.setDate(now.getDate() - 7);
    } else if (period === "30d") {
      startDate.setDate(now.getDate() - 30);
    } else if (period === "90d") {
      startDate.setDate(now.getDate() - 90);
    } else {
      startDate.setDate(now.getDate() - 30);
    }

    // 查询权限申请数据
    const requestStats = await db.permissionRequest.groupBy({
      by: ["status"],
      where: {
        createdAt: {
          gte: startDate,
          lte: now,
        },
      },
      _count: true,
    });

    // 统计各种状态的申请数量
    const statsMap: Record<string, number> = {};
    requestStats.forEach((stat) => {
      statsMap[stat.status] = stat._count;
    });

    const pending = statsMap["pending"] || 0;
    const approved = statsMap["approved"] || 0;
    const rejected = statsMap["rejected"] || 0;
    const revoked = statsMap["revoked"] || 0;
    const totalRequests = pending + approved + rejected + revoked;

    // 查询临时权限数据
    const activeTemporaryPermissions = await db.userTemporaryPermission.count({
      where: {
        isActive: true,
        expiresAt: {
          gte: now,
        },
      },
    });

    // 即将过期的权限（7 天内）
    const expiringDate = new Date();
    expiringDate.setDate(now.getDate() + 7);
    const expiringPermissions = await db.userTemporaryPermission.count({
      where: {
        isActive: true,
        expiresAt: {
          gte: now,
          lte: expiringDate,
        },
      },
    });

    // 计算净变化（批准的 - 撤销的）
    const netChange = approved - revoked;

    // 计算批准率
    const approvalRate =
      totalRequests > 0 ? Math.round((approved / totalRequests) * 100) : 0;

    // 每日活跃用户（有权限申请或临时权限的用户）
    const dailyActiveUsers = await db.$queryRaw<
      Array<{ date: string; count: number }>
    >`
      SELECT 
        DATE(created_at) as date,
        COUNT(DISTINCT user_id) as count
      FROM (
        SELECT user_id, created_at FROM permission_request
        WHERE created_at >= ${startDate}
        UNION
        SELECT user_id, created_at FROM user_temporary_permission
        WHERE created_at >= ${startDate}
      ) AS combined
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at)
    `;

    // 权限分布（按模块统计）
    const permissionDistribution = await db.$queryRaw<
      Array<{ module: string; count: number }>
    >`
      SELECT 
        p.module,
        COUNT(*) as count
      FROM permission_request pr
      JOIN permission p ON pr.permission_id = p.permission_id
      WHERE pr.created_at >= ${startDate}
      GROUP BY p.module
      ORDER BY count DESC
      LIMIT 10
    `;

    // 角色权限统计
    const rolePermissionStats = await db.$queryRaw<
      Array<{ role: string; count: number }>
    >`
      SELECT 
        u.role,
        COUNT(DISTINCT pr.permission_id) as count
      FROM permission_request pr
      JOIN user u ON pr.user_id = u.id
      WHERE pr.created_at >= ${startDate}
      GROUP BY u.role
      ORDER BY count DESC
    `;

    // 用户权限统计（Top 10）
    const userPermissionStats = await db.$queryRaw<
      Array<{ userId: string; username: string; count: number }>
    >`
      SELECT 
        u.id as userId,
        u.username,
        COUNT(*) as count
      FROM permission_request pr
      JOIN user u ON pr.user_id = u.id
      WHERE pr.created_at >= ${startDate}
      GROUP BY u.id, u.username
      ORDER BY count DESC
      LIMIT 10
    `;

    return NextResponse.json({
      success: true,
      data: {
        period,
        summary: {
          totalRequests: totalRequests || 0,
          approvalRate,
          totalGrants: activeTemporaryPermissions,
          totalRevokes: revoked,
          expiringPermissions: expiringPermissions || 0,
          netChange: netChange || 0,
        },
        requestStats: {
          pending: pending || 0,
          approved: approved || 0,
          rejected: rejected || 0,
          revoked: revoked || 0,
        },
        dailyActiveUsers: dailyActiveUsers.map((item) => ({
          date: item.date,
          count: item.count,
        })),
        permissionDistribution: permissionDistribution.map((item) => ({
          module: item.module,
          count: item.count,
        })),
        rolePermissionStats: rolePermissionStats.map((item) => ({
          role: item.role,
          count: item.count,
        })),
        userPermissionStats: userPermissionStats.map((item) => ({
          userId: item.userId,
          username: item.username,
          count: item.count,
        })),
      },
    });
  } catch (error) {
    console.error("获取权限分析数据失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: `获取权限分析数据失败：${error instanceof Error ? error.message : String(error)}`,
      },
      { status: 500 },
    );
  }
}
