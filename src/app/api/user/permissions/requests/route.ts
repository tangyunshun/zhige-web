import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { permissionModules } from "@/config/permission-modules";

// 获取用户的权限申请记录
export async function GET(request: NextRequest) {
  try {
    // 获取token
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    // 解析token
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

    // 获取用户的申请记录
    const requests = await prisma.permissionRequest.findMany({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // 获取所有权限信息用于映射名称
    const allPermissions = permissionModules.flatMap((module) =>
      module.permissions.map((p) => ({
        id: p.id,
        name: p.name,
        moduleName: module.name,
      })),
    );

    // 格式化申请记录
    const formattedRequests = requests.map((req) => {
      const permission = allPermissions.find((p) => p.id === req.permissionId);
      return {
        id: req.id,
        permissionId: req.permissionId,
        permissionName: permission?.name || req.permissionId,
        moduleName: permission?.moduleName || "其他",
        reason: req.reason,
        status: req.status,
        createdAt: req.createdAt,
        reviewedAt: req.reviewedAt,
        reviewNote: req.reviewNote,
      };
    });

    return NextResponse.json({
      success: true,
      requests: formattedRequests,
    });
  } catch (error) {
    console.error("获取权限申请记录失败:", error);
    return NextResponse.json(
      { success: false, message: "获取申请记录失败" },
      { status: 500 },
    );
  }
}
