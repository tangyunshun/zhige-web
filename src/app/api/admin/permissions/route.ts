import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";
import { permissionCache } from "@/lib/permission-cache";
import {
  isBasicPermission,
  isCreatorPermission,
} from "@/config/permission-modules";

export async function GET(request: NextRequest) {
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

  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const permissions = await db.permission.findMany({
      where: includeInactive ? {} : { isActive: true },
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

    return NextResponse.json({
      success: true,
      data: groupedPermissions,
      allPermissions: permissions.map((permission) => ({
        ...permission,
        roles: permission.rolePermissions.map((rp) => rp.roleId),
        isBasic: isBasicPermission(permission.permissionId),
        isCreator: isCreatorPermission(permission.permissionId),
      })),
    });
  } catch (error) {
    console.error("获取权限列表失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限列表失败" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.EDIT,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const body = await request.json();

    if (body.permissionId && body.name && body.module && !body.roles) {
      const { permissionId, name, description, module } = body;

      const existingPermission = await db.permission.findUnique({
        where: { permissionId },
      });

      if (existingPermission) {
        return NextResponse.json(
          { success: false, error: "权限ID已存在" },
          { status: 400 },
        );
      }

      const permission = await db.permission.create({
        data: {
          permissionId,
          name,
          description,
          module,
          isActive: true,
          isSystem: false,
        },
      });

      const ipAddress = request.headers.get("x-forwarded-for") || "";
      const userAgent = request.headers.get("user-agent") || "";

      await db.permissionLog.create({
        data: {
          action: "create",
          userId: permissionResult.user.id,
          permissionId,
          ipAddress,
          userAgent,
          description: `创建权限 ${permissionId}: ${name}`,
        },
      });

      permissionCache.clearPermissionCache(permissionId);

      return NextResponse.json({ success: true, data: permission });
    }

    const { permissionId, roles } = body;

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
          userId: permissionResult.user.id,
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
        userId: permissionResult.user.id,
        permissionId,
        ipAddress,
        userAgent,
        description: `更新权限 ${permissionId} 的角色分配`,
      },
    });

    permissionCache.clearPermissionCache(permissionId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("操作失败:", error);
    return NextResponse.json(
      { success: false, error: "操作失败" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.EDIT,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { permissionId, name, description, module } = await request.json();

    if (!permissionId) {
      return NextResponse.json(
        { success: false, error: "权限ID不能为空" },
        { status: 400 },
      );
    }

    const permission = await db.permission.findUnique({
      where: { permissionId },
    });

    if (!permission) {
      return NextResponse.json(
        { success: false, error: "权限不存在" },
        { status: 404 },
      );
    }

    if (permission.isSystem) {
      return NextResponse.json(
        { success: false, error: "系统权限不能修改" },
        { status: 400 },
      );
    }

    const updatedPermission = await db.permission.update({
      where: { permissionId },
      data: {
        name: name || permission.name,
        description:
          description !== undefined ? description : permission.description,
        module: module || permission.module,
      },
    });

    const ipAddress = request.headers.get("x-forwarded-for") || "";
    const userAgent = request.headers.get("user-agent") || "";

    await db.permissionLog.create({
      data: {
        action: "update",
        userId: permissionResult.user.id,
        permissionId,
        ipAddress,
        userAgent,
        description: `更新权限 ${permissionId}`,
      },
    });

    permissionCache.clearPermissionCache(permissionId);

    return NextResponse.json({ success: true, data: updatedPermission });
  } catch (error) {
    console.error("更新权限失败:", error);
    return NextResponse.json(
      { success: false, error: "更新权限失败" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.DELETE,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const permissionId = searchParams.get("permissionId");

    if (!permissionId) {
      return NextResponse.json(
        { success: false, error: "权限ID不能为空" },
        { status: 400 },
      );
    }

    const permission = await db.permission.findUnique({
      where: { permissionId },
    });

    if (!permission) {
      return NextResponse.json(
        { success: false, error: "权限不存在" },
        { status: 404 },
      );
    }

    if (permission.isSystem) {
      return NextResponse.json(
        { success: false, error: "系统权限不能删除" },
        { status: 400 },
      );
    }

    await db.rolePermission.deleteMany({
      where: { permissionId },
    });

    await db.permission.delete({
      where: { permissionId },
    });

    const ipAddress = request.headers.get("x-forwarded-for") || "";
    const userAgent = request.headers.get("user-agent") || "";

    await db.permissionLog.create({
      data: {
        action: "delete",
        userId: permissionResult.user.id,
        permissionId,
        ipAddress,
        userAgent,
        description: `删除权限 ${permissionId}`,
      },
    });

    permissionCache.clearPermissionCache(permissionId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除权限失败:", error);
    return NextResponse.json(
      { success: false, error: "删除权限失败" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.EDIT,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { permissionId, isActive } = await request.json();

    if (!permissionId || typeof isActive !== "boolean") {
      return NextResponse.json(
        { success: false, error: "权限ID和状态不能为空" },
        { status: 400 },
      );
    }

    const permission = await db.permission.findUnique({
      where: { permissionId },
    });

    if (!permission) {
      return NextResponse.json(
        { success: false, error: "权限不存在" },
        { status: 404 },
      );
    }

    if (permission.isSystem) {
      return NextResponse.json(
        { success: false, error: "系统权限不能禁用" },
        { status: 400 },
      );
    }

    const updatedPermission = await db.permission.update({
      where: { permissionId },
      data: { isActive },
    });

    const ipAddress = request.headers.get("x-forwarded-for") || "";
    const userAgent = request.headers.get("user-agent") || "";

    await db.permissionLog.create({
      data: {
        action: isActive ? "enable" : "disable",
        userId: permissionResult.user.id,
        permissionId,
        ipAddress,
        userAgent,
        description: `${isActive ? "启用" : "禁用"}权限 ${permissionId}`,
      },
    });

    permissionCache.clearPermissionCache(permissionId);

    return NextResponse.json({ success: true, data: updatedPermission });
  } catch (error) {
    console.error("更新权限状态失败:", error);
    return NextResponse.json(
      { success: false, error: "更新权限状态失败" },
      { status: 500 },
    );
  }
}
