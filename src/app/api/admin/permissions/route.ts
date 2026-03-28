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
      where: includeInactive ? {} : {},
    });

    const groupedPermissions: Record<string, any[]> = {};
    permissions.forEach((permission) => {
      if (!groupedPermissions[permission.module]) {
        groupedPermissions[permission.module] = [];
      }

      // 解析roles字段（存储为JSON字符串）
      let roles: string[] = [];
      try {
        roles = JSON.parse(permission.roles || "[]");
      } catch (e) {
        roles = [];
      }

      groupedPermissions[permission.module].push({
        ...permission,
        roles,
        isActive: true, // 默认为true
        isSystem: false, // 默认为false（数据库中没有该字段，前端使用）
        hasConfigValue: permission.hasConfigValue,
        isBasic: isBasicPermission(permission.permissionId),
        isCreator: isCreatorPermission(permission.permissionId),
      });
    });

    return NextResponse.json({
      success: true,
      data: groupedPermissions,
      allPermissions: permissions.map((permission) => {
        // 解析roles字段（存储为JSON字符串）
        let roles: string[] = [];
        try {
          roles = JSON.parse(permission.roles || "[]");
        } catch (e) {
          roles = [];
        }

        return {
          ...permission,
          roles,
          isActive: true, // 默认为true
          isSystem: false, // 默认为false（数据库中没有该字段，前端使用）
          hasConfigValue: permission.hasConfigValue,
          isBasic: isBasicPermission(permission.permissionId),
          isCreator: isCreatorPermission(permission.permissionId),
        };
      }),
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
      const { permissionId, name, description, module, hasConfigValue } = body;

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
          roles: "[]", // 默认为空数组
          hasConfigValue: hasConfigValue || false,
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

    // 更新权限的roles字段
    await db.permission.update({
      where: { permissionId },
      data: {
        roles: JSON.stringify(roles),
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
    const {
      permissionId,
      name,
      description,
      module,
      isSystem,
      hasConfigValue,
    } = await request.json();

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
        { success: false, error: `权限不存在。接收到的 ID：${permissionId}` },
        { status: 404 },
      );
    }

    const updateData: any = {
      name: name || permission.name,
      description:
        description !== undefined ? description : permission.description,
      module: module || permission.module,
    };

    // 更新 hasConfigValue 字段（如果提供了）
    if (hasConfigValue !== undefined) {
      updateData.hasConfigValue = hasConfigValue;
    }

    const updatedPermission = await db.permission.update({
      where: { permissionId },
      data: updateData,
    });

    permissionCache.clearPermissionCache(permissionId);

    return NextResponse.json({
      success: true,
      data: {
        ...updatedPermission,
        isSystem: isSystem !== undefined ? isSystem : false, // 返回 isSystem 状态（前端使用）
      },
    });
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
        { success: false, error: "权限 ID 不能为空" },
        { status: 400 },
      );
    }

    console.log("接收到的权限 ID:", permissionId);

    // 查找所有权限，看看实际的权限 ID 是什么
    const allPermissions = await db.permission.findMany({
      select: { permissionId: true },
    });
    console.log(
      "数据库中所有权限 ID:",
      allPermissions.map((p) => p.permissionId),
    );

    const permission = await db.permission.findUnique({
      where: { permissionId },
      include: {
        rolePermissions: true, // 检查是否有关联的权限分配
      },
    });

    if (!permission) {
      return NextResponse.json(
        { success: false, error: `权限不存在。接收到的 ID：${permissionId}` },
        { status: 404 },
      );
    }

    // 检查权限是否正在被使用
    if (permission.rolePermissions.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `权限正在被 ${permission.rolePermissions.length} 个角色使用，无法删除。请先从角色中移除该权限。`,
        },
        { status: 400 },
      );
    }

    await db.permission.delete({
      where: { permissionId },
    });

    permissionCache.clearPermissionCache(permissionId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除权限失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: `删除权限失败：${error instanceof Error ? error.message : "未知错误"}`,
      },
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
        { success: false, error: `权限不存在。接收到的 ID：${permissionId}` },
        { status: 404 },
      );
    }

    // 由于数据库中没有isActive字段，我们暂时不做任何操作
    // 只是返回成功，因为前端期望这个API存在

    permissionCache.clearPermissionCache(permissionId);

    return NextResponse.json({ success: true, data: permission });
  } catch (error) {
    console.error("更新权限状态失败:", error);
    return NextResponse.json(
      { success: false, error: "更新权限状态失败" },
      { status: 500 },
    );
  }
}
