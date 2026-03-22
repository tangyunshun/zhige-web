import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { permissionModules } from "@/config/permission-modules";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

    const requests = await db.permissionRequest.findMany({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const temporaryPermissions = await db.userTemporaryPermission.findMany({
      where: {
        userId,
        isActive: true,
      },
    });

    const tempPermMap = new Map(
      temporaryPermissions.map((tp) => [tp.permissionId, tp])
    );

    const allPermissions = permissionModules.flatMap((module) =>
      module.permissions.map((p) => ({
        id: p.id,
        name: p.name,
        moduleName: module.name,
      })),
    );

    const durationLabels: Record<string, string> = {
      "1_month": "1个月",
      "3_months": "3个月",
      "6_months": "6个月",
      "1_year": "1年",
      "permanent": "永久",
    };

    const formattedRequests = requests.map((req) => {
      const permission = allPermissions.find((p) => p.id === req.permissionId);
      const tempPerm = tempPermMap.get(req.permissionId);
      
      return {
        id: req.id,
        permissionId: req.permissionId,
        permissionName: permission?.name || req.permissionId,
        moduleName: permission?.moduleName || "其他",
        reason: req.reason,
        duration: req.duration,
        durationLabel: durationLabels[req.duration] || req.duration,
        status: req.status,
        createdAt: req.createdAt,
        reviewedAt: req.reviewedAt,
        reviewNote: req.reviewNote,
        expiresAt: tempPerm?.expiresAt || null,
        isExpired: tempPerm?.expiresAt ? new Date(tempPerm.expiresAt) < new Date() : false,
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

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

    const body = await request.json();
    const { permissionId, reason, duration } = body;

    // 验证必填字段
    if (!permissionId || !reason || !duration) {
      return NextResponse.json(
        { success: false, message: "请填写完整的申请信息" },
        { status: 400 },
      );
    }

    // 检查用户是否存在
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    // 检查是否已有待审核的申请
    const existingRequest = await db.permissionRequest.findFirst({
      where: {
        userId: userId,
        permissionId: permissionId,
        status: "pending",
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        { success: false, message: "您已有该权限的待审核申请，请勿重复提交" },
        { status: 400 },
      );
    }

    // 创建新的权限申请
    const newRequest = await db.permissionRequest.create({
      data: {
        userId: userId,
        permissionId: permissionId,
        reason: reason,
        duration: duration,
        status: "pending",
      },
    });

    // 创建通知给管理员
    await db.notification.create({
      data: {
        userId: "admin", // 发送给管理员
        type: "permission_request",
        title: "新的权限申请",
        content: `用户 ${user.username} 申请了 ${permissionId} 权限`,
        isRead: false,
        metadata: JSON.stringify({
          requestId: newRequest.id,
          permissionId: permissionId,
          userId: userId,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      message: "申请提交成功",
      data: {
        id: newRequest.id,
        permissionId: newRequest.permissionId,
        status: newRequest.status,
        createdAt: newRequest.createdAt,
      },
    });
  } catch (error) {
    console.error("提交权限申请失败:", error);
    return NextResponse.json(
      { success: false, message: "提交申请失败" },
      { status: 500 },
    );
  }
}
