import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";
import { permissionCache } from "@/lib/permission-cache";
import {
  isBasicPermission,
  isCreatorPermission,
} from "@/config/permission-modules";

// 获取权限列表，按模块分组
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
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

    const groupedPermissions: Record<string, any[]> = {};
    permissions.forEach((permission) => {
      if (!groupedPermissions[permission.module]) {
        groupedPermissions[permission.module] = [];
      }
      groupedPermissions[permission.module].push({
        ...permission,
        roles: permission.rolePermissions.map((rp) => rp.roleId),
        isBasic: isBasicPermission(permission.permissionId),
        isCreator: isCreatorPermission(permission.permissionId),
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
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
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

    const currentRolePermissions = await db.rolePermission.findMany({
      where: { permissionId },
    });

    const currentRoleIds = currentRolePermissions.map((rp) => rp.roleId);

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

    const ipAddress = request.headers.get("x-forwarded-for") || "";
    const userAgent = request.headers.get("user-agent") || "";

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

      await db.permissionLog.create({
        data: {
          action: "assign",
          userId: user.id,
          roleId,
          permissionId,
          ipAddress,
          userAgent,
          description: `为角色 ${roleId} 分配权限 ${permissionId}`,
        },
      });
    }

    await db.permissionLog.create({
      data: {
        action: "update",
        userId: user.id,
        permissionId,
        ipAddress,
        userAgent,
        description: `更新权限 ${permissionId} 的角色分配`,
      },
    });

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
