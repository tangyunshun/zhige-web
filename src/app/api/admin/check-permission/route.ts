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

    // 检查缓存中是否有权限检查结果
    const cachedResult = permissionCache.get(userId, permissionId);
    if (cachedResult !== undefined) {
      // 记录权限检查日志
      await logPermissionAction({
        action: "check",
        userId: userId,
        permissionId: permissionId,
        ipAddress: request.headers.get("x-forwarded-for") || "",
        userAgent: request.headers.get("user-agent") || "",
        description: `检查用户 ${userId} 是否拥有权限 ${permissionId}: ${cachedResult ? "是" : "否"} (缓存)`,
      });

      return NextResponse.json({
        hasPermission: cachedResult,
        message: "用户拥有该权限",
        fromCache: true,
      });
    }

    // 获取用户的所有角色
    const userRoles = user.userRoles.map((ur) => ur.role.roleId);

    // 检查用户是否拥有超级管理员或管理员角色
    if (userRoles.includes("super_admin") || userRoles.includes("admin")) {
      // 缓存权限检查结果
      permissionCache.set(userId, permissionId, true);

      // 记录权限检查日志
      await logPermissionAction({
        action: "check",
        userId: userId,
        permissionId: permissionId,
        ipAddress: request.headers.get("x-forwarded-for") || "",
        userAgent: request.headers.get("user-agent") || "",
        description: `检查用户 ${userId} 是否拥有权限 ${permissionId}: 是 (管理员角色)`,
      });

      return NextResponse.json({
        hasPermission: true,
        message: "用户拥有该权限",
      });
    }

    // 检查用户是否拥有特定权限
    const rolePermissions = await db.rolePermission.findMany({
      where: {
        permissionId: permissionId,
        roleId: {
          in: userRoles,
        },
      },
    });

    const hasPermission = rolePermissions.length > 0;

    // 缓存权限检查结果
    permissionCache.set(userId, permissionId, hasPermission);

    // 记录权限检查日志
    await logPermissionAction({
      action: "check",
      userId: userId,
      permissionId: permissionId,
      ipAddress: request.headers.get("x-forwarded-for") || "",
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
