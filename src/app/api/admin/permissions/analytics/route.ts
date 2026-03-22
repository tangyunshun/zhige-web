import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

interface PermissionInfo {
  permissionId: string;
  name: string;
  module: string;
}

interface RoleInfo {
  roleId: string;
  name: string;
}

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

    const now = new Date();
    const startDate = new Date();
    switch (period) {
      case "7d":
        startDate.setDate(now.getDate() - 7);
        break;
      case "30d":
        startDate.setDate(now.getDate() - 30);
        break;
      case "90d":
        startDate.setDate(now.getDate() - 90);
        break;
      case "1y":
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const [
      permissionRequests,
      userPermissions,
      expiringPermissions,
      rolePermissionStats,
    ] = await Promise.all([
      db.permissionRequest.findMany({
        where: {
          createdAt: { gte: startDate, lte: now },
        },
        select: { status: true },
      }),
      db.userTemporaryPermission.findMany({
        where: {
          createdAt: { gte: startDate, lte: now },
        },
        select: { id: true },
      }),
      db.userTemporaryPermission.count({
        where: {
          expiresAt: {
            gte: now,
            lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
          },
          isActive: true,
        },
      }),
      db.rolePermission.groupBy({
        by: ["roleId"],
        _count: { permissionId: true },
        orderBy: { _count: { permissionId: "desc" } },
      }),
    ]);

    const requestStats = {
      pending: permissionRequests.filter((r) => r.status === "pending").length,
      approved: permissionRequests.filter((r) => r.status === "approved")
        .length,
      rejected: permissionRequests.filter((r) => r.status === "rejected")
        .length,
      revoked: permissionRequests.filter((r) => r.status === "revoked").length,
    };

    const totalRequests = permissionRequests.length;
    const totalGrants = userPermissions.length;
    const revokes = await db.permissionLog.count({
      where: {
        action: "revoke",
        createdAt: { gte: startDate, lte: now },
      },
    });

    const permissionDistribution = await db.userTemporaryPermission.groupBy({
      by: ["permissionId"],
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 10,
    });

    const userPermissionStats = await db.userTemporaryPermission.groupBy({
      by: ["userId"],
      _count: { permissionId: true },
      orderBy: { _count: { permissionId: "desc" } },
      take: 10,
    });

    const permissionIds = permissionDistribution.map((p) => p.permissionId);
    const permissions = permissionIds.length > 0 
      ? await db.permission.findMany({
          where: { permissionId: { in: permissionIds } },
          select: { permissionId: true, name: true, module: true },
        })
      : [];
    const permissionMap = new Map<string, PermissionInfo>(
      permissions.map((p) => [p.permissionId, p]),
    );

    const roleIds = rolePermissionStats.map((r) => r.roleId);
    const roles = roleIds.length > 0 
      ? await db.roleConfig.findMany({
          where: { roleId: { in: roleIds } },
          select: { roleId: true, name: true },
        })
      : [];
    const roleMap = new Map<string, RoleInfo>(
      roles.map((r) => [r.roleId, r]),
    );

    const userIds = userPermissionStats.map((u) => u.userId);
    const users = userIds.length > 0 
      ? await db.user.findMany({
          where: { id: { in: userIds } },
          select: { 
            id: true, 
            username: true,
            userProfile: {
              select: { nickname: true }
            }
          },
        })
      : [];
    const userMap = new Map<string, { id: string; username: string; userProfile: { nickname: string | null } | null }>(
      users.map((u) => [u.id, u]),
    );

    const dailyActiveMap = new Map<
      string,
      { activeUsers: Set<string>; totalOperations: number }
    >();
    const logs = await db.permissionLog.findMany({
      where: {
        createdAt: { gte: startDate, lte: now },
      },
      select: { createdAt: true, userId: true },
      take: 1000,
    });

    logs.forEach((log) => {
      const date = log.createdAt.toISOString().split("T")[0];
      if (!dailyActiveMap.has(date)) {
        dailyActiveMap.set(date, {
          activeUsers: new Set(),
          totalOperations: 0,
        });
      }
      const entry = dailyActiveMap.get(date)!;
      entry.activeUsers.add(log.userId);
      entry.totalOperations++;
    });

    const dailyActiveUsersArray = Array.from(dailyActiveMap.entries())
      .map(([date, data]) => ({
        date,
        activeUsers: data.activeUsers.size,
        totalOperations: data.totalOperations,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30);

    return NextResponse.json({
      success: true,
      data: {
        period,
        summary: {
          totalRequests,
          approvalRate:
            totalRequests > 0
              ? Math.round((requestStats.approved / totalRequests) * 100)
              : 0,
          totalGrants,
          totalRevokes: revokes,
          expiringPermissions,
          netChange: totalGrants - revokes,
        },
        requestStats,
        dailyActiveUsers: dailyActiveUsersArray,
        permissionDistribution: permissionDistribution.map((p) => {
          const perm = permissionMap.get(p.permissionId);
          return {
            permissionId: p.permissionId,
            count: p._count.id,
            permission: perm ? { name: perm.name, module: perm.module } : { name: p.permissionId, module: "未知" },
          };
        }),
        rolePermissionStats: rolePermissionStats.map((r) => {
          const role = roleMap.get(r.roleId);
          return {
            roleId: r.roleId,
            count: r._count.permissionId,
            role: role ? { name: role.name } : { name: r.roleId },
          };
        }),
        userPermissionStats: userPermissionStats.map((u) => {
          const user = userMap.get(u.userId);
          return {
            userId: u.userId,
            count: u._count.permissionId,
            user: user 
              ? { name: user.userProfile?.nickname || user.username, email: user.username } 
              : { name: null, email: u.userId },
          };
        }),
      },
    });
  } catch (error) {
    console.error("获取权限分析数据失败:", error);
    return NextResponse.json(
      { success: false, error: `获取权限分析数据失败: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 },
    );
  }
}
