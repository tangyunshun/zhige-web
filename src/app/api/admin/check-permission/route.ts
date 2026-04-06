import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logPermissionAction } from "@/lib/permission-log";
import { permissionCache } from "@/lib/permission-cache";

// 检查用户是否拥有特定权限
export async function POST(request: NextRequest) {
  try {
    const { userId, permissionId } = await request.json();

    if (!userId || !permissionId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    // 获取用户信息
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
      return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    }

    // 获取用户角色
    const userRoles = user.userRoles.map((ur) => ur.role.roleId);

    // 检查用户是否拥有超级管理员或管理员角色
    if (userRoles.includes("super_admin") || userRoles.includes("admin")) {
      // 记录权限检查日志
      await logPermissionAction({
        action: "check",
        userId: userId,
        permission: permissionId,
        granted: true,
        ip: request.headers.get("x-forwarded-for") || "",
        userAgent: request.headers.get("user-agent") || "",
        description: `检查用户 ${userId} 是否拥有权限 ${permissionId}: 是 (管理员角色)`,
      });

      return NextResponse.json({
        hasPermission: true,
        message: "用户拥有该权限",
      });
    }

    // 检查缓存中是否有用户权限列表
    let userPermissions = permissionCache.get(userId);

    if (!userPermissions) {
      // 查询用户权限
      const rolePermissions = await db.rolePermission.findMany({
        where: {
          roleId: {
            in: userRoles,
          },
        },
        include: {
          permission: true,
        },
      });

      userPermissions = rolePermissions.map((rp) => rp.permission.permissionId);

      // 缓存用户权限列表
      permissionCache.set(userId, userPermissions);
    }

    // 检查用户是否拥有该权限
    const hasPermission =
      userPermissions.includes(permissionId) || userPermissions.includes("*");

    // 记录权限检查日志
    await logPermissionAction({
      action: "check",
      userId: userId,
      permission: permissionId,
      granted: hasPermission,
      ip: request.headers.get("x-forwarded-for") || "",
      userAgent: request.headers.get("user-agent") || "",
      description: `检查用户 ${userId} 是否拥有权限 ${permissionId}: ${hasPermission ? "是" : "否"}`,
    });

    return NextResponse.json({
      hasPermission,
      message: hasPermission ? "用户拥有该权限" : "用户缺少该权限",
    });
  } catch (error) {
    console.error("检查权限失败:", error);
    return NextResponse.json({ error: "检查权限失败" }, { status: 500 });
  }
}
