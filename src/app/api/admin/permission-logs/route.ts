import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 获取权限日志
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    // 检查用户是否拥有查看权限日志的权限
    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "用户不存在" },
        { status: 404 },
      );
    }

    // 获取用户的所有角色
    const userRoles = user.userRoles.map((ur) => ur.role.roleId);

    // 检查用户是否拥有超级管理员或管理员角色，或者拥有system:security权限
    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      // 检查用户是否拥有system:security权限
      const rolePermissions = await db.rolePermission.findMany({
        where: {
          permissionId: "system:security",
          roleId: {
            in: userRoles,
          },
        },
      });

      if (rolePermissions.length === 0) {
        return NextResponse.json(
          { success: false, error: "权限不足" },
          { status: 403 },
        );
      }
    }

    const {
      action,
      userId: filterUserId,
      roleId,
      permissionId,
      startDate,
      endDate,
      limit = 100,
      offset = 0,
    } = await request.json();

    const where: any = {};

    if (action) {
      where.action = action;
    }

    if (filterUserId) {
      where.userId = filterUserId;
    }

    if (roleId) {
      where.roleId = roleId;
    }

    if (permissionId) {
      where.permissionId = permissionId;
    }

    if (startDate) {
      where.createdAt = {
        ...where.createdAt,
        gte: new Date(startDate),
      };
    }

    if (endDate) {
      where.createdAt = {
        ...where.createdAt,
        lte: new Date(endDate + "T23:59:59"),
      };
    }

    const [logs, total] = await Promise.all([
      db.permissionLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      db.permissionLog.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        logs,
        total,
        limit,
        offset,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取权限日志失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限日志失败" },
      { status: 500 },
    );
  }
}
