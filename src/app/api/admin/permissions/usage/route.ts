import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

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
    const rolePermissions = await db.rolePermission.groupBy({
      by: ["permissionId"],
      _count: {
        roleId: true,
      },
    });

    const usageData = rolePermissions.map((item) => ({
      permissionId: item.permissionId,
      count: item._count.roleId,
    }));

    return NextResponse.json({
      success: true,
      data: usageData,
    });
  } catch (error: any) {
    console.error("获取权限使用情况失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限使用情况失败: " + (error.message || error) },
      { status: 500 },
    );
  }
}
