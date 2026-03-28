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
    // 查询每个权限被多少个角色使用
    const usageData = await db.rolePermission.groupBy({
      by: ["permissionId"],
      _count: {
        permissionId: true,
      },
    });

    // 转换为前端需要的格式
    const formattedData = usageData.map((item) => ({
      permissionId: item.permissionId,
      count: item._count.permissionId,
    }));

    return NextResponse.json({
      success: true,
      data: formattedData,
    });
  } catch (error: any) {
    console.error("获取权限使用情况失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限使用情况失败：" + (error.message || error) },
      { status: 500 },
    );
  }
}
