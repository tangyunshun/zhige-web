import { NextRequest, NextResponse } from "next/server";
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
    // 导入数据库连接
    const { db } = await import("@/lib/db");

    // 计算每个角色的权限数量
    const rolePermissionsCount = await db.rolePermission.groupBy({
      by: ["roleId"],
      _count: {
        permissionId: true,
      },
    });

    // 转换为期望的格式
    const data = rolePermissionsCount.map((item) => ({
      roleId: item.roleId,
      count: item._count.permissionId,
    }));

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("获取角色权限数量失败:", error);
    return NextResponse.json(
      { success: false, error: "获取角色权限数量失败" },
      { status: 500 }
    );
  }
}
