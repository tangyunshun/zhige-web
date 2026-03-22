import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

export async function GET(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.ROLE.LIST,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status }
    );
  }

  try {
    const rolePermissions = await db.rolePermission.groupBy({
      by: ['roleId'],
      _count: {
        roleId: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: rolePermissions.map(rp => ({
        roleId: rp.roleId,
        count: rp._count.roleId,
      })),
    });
  } catch (error) {
    console.error("获取角色权限数量失败:", error);
    return NextResponse.json(
      { success: false, error: "获取角色权限数量失败" },
      { status: 500 }
    );
  }
}
