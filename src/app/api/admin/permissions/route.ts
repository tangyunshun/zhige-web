import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";
import { logPermissionAction } from "@/lib/permission-log";
import { permissionCache } from "@/lib/permission-cache";

// 获取权限列表，按模块分组
export async function GET(request: NextRequest) {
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

    // 检查用户是否拥有permission:list权限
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

    // 检查用户是否拥有超级管理员或管理员角色，或者拥有permission:list权限
    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      // 检查用户是否拥有permission:list权限
      const rolePermissions = await db.rolePermission.findMany({
        where: {
          permissionId: "permission:list",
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

    const permissions = await db.permission.findMany({
      where: { isActive: true },
      include: {
        rolePermissions: true,
      },
    });

    // 按模块分组
    const groupedPermissions: Record<string, any[]> = {};
    permissions.forEach((permission) => {
      if (!groupedPermissions[permission.module]) {
        groupedPermissions[permission.module] = [];
      }
      groupedPermissions[permission.module].push({
        ...permission,
        roles: permission.rolePermissions.map((rp) => rp.roleId),
      });
    });

    return NextResponse.json({ success: true, data: groupedPermissions });
  } catch (error) {
    console.error("获取权限列表失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限列表失败" },
      { status: 500 },
    );
  }
}

// 更新权限分配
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

    // 检查用户是否拥有permission:update权限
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

    // 检查用户是否拥有超级管理员或管理员角色，或者拥有permission:update权限
    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      // 检查用户是否拥有permission:update权限
      const rolePermissions = await db.rolePermission.findMany({
        where: {
          permissionId: "permission:update",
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

    const { permissionId, roles } = await request.json();

    if (!permissionId || !Array.isArray(roles)) {
      return NextResponse.json(
        { success: false, error: "权限ID和角色列表不能为空" },
        { status: 400 },
      );
    }

    // 获取当前权限的角色分配
    const currentRolePermissions = await db.rolePermission.findMany({
      where: { permissionId },
    });

    const currentRoleIds = currentRolePermissions.map((rp) => rp.roleId);

    // 移除不再分配的角色
    const rolesToRemove = currentRoleIds.filter(
      (roleId) => !roles.includes(roleId),
    );
    for (const roleId of rolesToRemove) {
      await db.rolePermission.delete({
        where: {
          roleId_permissionId: {
            roleId,
            permissionId,
          },
        },
      });
    }

    // 添加新分配的角色
    const rolesToAdd = roles.filter(
      (roleId) => !currentRoleIds.includes(roleId),
    );
    for (const roleId of rolesToAdd) {
      await db.rolePermission.create({
        data: {
          roleId,
          permissionId,
        },
      });

      // 记录权限分配日志
      await logPermissionAction({
        action: "assign",
        userId: user.id,
        roleId,
        permissionId,
        ipAddress: request.ip,
        userAgent: request.headers.get("user-agent"),
        description: `为角色 ${roleId} 分配权限 ${permissionId}`,
      });
    }

    // 记录权限更新日志
    await logPermissionAction({
      action: "update",
      userId: user.id,
      permissionId,
      ipAddress: request.ip,
      userAgent: request.headers.get("user-agent"),
      description: `更新权限 ${permissionId} 的角色分配`,
    });

    // 清除与该权限相关的所有缓存
    permissionCache.clearPermissionCache(permissionId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("更新权限分配失败:", error);
    return NextResponse.json(
      { success: false, error: "更新权限分配失败" },
      { status: 500 },
    );
  }
}
