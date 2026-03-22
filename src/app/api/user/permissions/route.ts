import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { permissionModules } from "@/config/permission-modules";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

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

    const userRoleIds = user.userRoles.map((ur) => ur.roleId);

    const allPermissionIds = new Set<string>();

    if (userRoleIds.includes("super_admin") || userRoleIds.includes("admin")) {
      const allPermissions = await db.permission.findMany({
        select: { permissionId: true },
      });
      allPermissions.forEach((p) => allPermissionIds.add(p.permissionId));
    } else {
      const rolePermissions = await db.permission.findMany({
        where: {
          rolePermissions: {
            some: {
              roleId: {
                in: userRoleIds,
              },
            },
          },
        },
        select: { permissionId: true },
      });
      rolePermissions.forEach((p) => allPermissionIds.add(p.permissionId));
    }

    const temporaryPermissions = await db.userTemporaryPermission.findMany({
      where: {
        userId,
        isActive: true,
        AND: [
          {
            OR: [
              { effectiveAt: null },
              { effectiveAt: { lte: new Date() } },
            ],
          },
          {
            OR: [
              { expiresAt: null },
              { expiresAt: { gt: new Date() } },
            ],
          },
        ],
      },
    });

    temporaryPermissions.forEach((tp) => {
      allPermissionIds.add(tp.permissionId);
    });

    const permissionDetails = await db.permission.findMany({
      where: {
        permissionId: {
          in: Array.from(allPermissionIds),
        },
      },
      select: {
        permissionId: true,
        name: true,
        module: true,
      },
    });

    const tempPermissionMap = new Map(
      temporaryPermissions.map((tp) => [tp.permissionId, tp])
    );

    const permissionsWithDetails = permissionDetails.map((p) => {
      const tempPerm = tempPermissionMap.get(p.permissionId);
      return {
        id: p.permissionId,
        name: p.name,
        module: p.module,
        isTemporary: !!tempPerm,
        expiresAt: tempPerm?.expiresAt || null,
        grantedAt: tempPerm?.createdAt || null,
        effectiveAt: tempPerm?.effectiveAt || null,
        isRecurring: tempPerm?.isRecurring || false,
        recurrenceRule: tempPerm?.recurrenceRule || null,
      };
    });

    const basicPermissions: typeof permissionsWithDetails = permissionModules.flatMap((module) =>
      module.permissions
        .filter((p) => p.isBasic)
        .map((p) => ({
          id: p.id,
          name: p.name,
          module: module.name,
          isTemporary: false,
          expiresAt: null,
          grantedAt: null,
          effectiveAt: null,
          isRecurring: false,
          recurrenceRule: null,
        }))
    );

    const allPermissionsMap = new Map<string, typeof permissionsWithDetails[0]>();
    
    basicPermissions.forEach((p) => {
      allPermissionsMap.set(p.id, p);
    });
    
    permissionsWithDetails.forEach((p) => {
      allPermissionsMap.set(p.id, p);
    });

    return NextResponse.json({
      permissions: Array.from(allPermissionsMap.values()),
      roleIds: userRoleIds,
    });
  } catch (error) {
    console.error("获取用户权限失败:", error);
    return NextResponse.json({ error: "获取用户权限失败" }, { status: 500 });
  }
}
