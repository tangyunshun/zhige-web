import { NextRequest, NextResponse } from "next/server";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

export async function GET(request: NextRequest) {
  try {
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

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "30d";

    // 返回空数据，因为相关表不存在
    return NextResponse.json({
      success: true,
      data: {
        period,
        summary: {
          totalRequests: 0,
          approvalRate: 0,
          totalGrants: 0,
          totalRevokes: 0,
          expiringPermissions: 0,
          netChange: 0,
        },
        requestStats: {
          pending: 0,
          approved: 0,
          rejected: 0,
          revoked: 0,
        },
        dailyActiveUsers: [],
        permissionDistribution: [],
        rolePermissionStats: [],
        userPermissionStats: [],
      },
    });
  } catch (error) {
    console.error("获取权限分析数据失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: `获取权限分析数据失败: ${error instanceof Error ? error.message : String(error)}`,
      },
      { status: 500 },
    );
  }
}
