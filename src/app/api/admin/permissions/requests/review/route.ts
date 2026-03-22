import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";
import { permissionModules } from "@/config/permission-modules";

function calculateExpiresAt(duration: string): Date | null {
  const now = new Date();
  switch (duration) {
    case "1_month":
      return new Date(now.setMonth(now.getMonth() + 1));
    case "3_months":
      return new Date(now.setMonth(now.getMonth() + 3));
    case "6_months":
      return new Date(now.setMonth(now.getMonth() + 6));
    case "1_year":
      return new Date(now.setFullYear(now.getFullYear() + 1));
    case "permanent":
      return null;
    default:
      return new Date(now.setMonth(now.getMonth() + 1));
  }
}

function getPermissionName(permissionId: string): string {
  for (const module of permissionModules) {
    for (const permission of module.permissions) {
      if (permission.id === permissionId) {
        return permission.name;
      }
    }
  }
  return permissionId;
}

export async function POST(request: NextRequest) {
  try {
    const reviewer = await getAuthUser();

    if (!reviewer) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (reviewer.role !== "admin" && reviewer.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const { requestId, status, reviewNote } = await request.json();

    if (!requestId || !status || !["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "缺少必要参数或参数无效" },
        { status: 400 },
      );
    }

    const permissionRequest = await db.permissionRequest.findUnique({
      where: { id: requestId },
    });

    if (!permissionRequest) {
      return NextResponse.json(
        { success: false, message: "权限申请记录不存在" },
        { status: 404 },
      );
    }

    if (permissionRequest.status !== "pending") {
      return NextResponse.json(
        { success: false, message: "该权限申请已处理" },
        { status: 400 },
      );
    }

    const permissionName = getPermissionName(permissionRequest.permissionId);

    await db.$transaction(async (tx) => {
      await tx.permissionRequest.update({
        where: { id: requestId },
        data: {
          status,
          reviewedBy: reviewer.id,
          reviewNote,
          reviewedAt: new Date(),
        },
      });

      if (status === "approved") {
        const existingPermission = await tx.userTemporaryPermission.findFirst({
          where: {
            userId: permissionRequest.userId,
            permissionId: permissionRequest.permissionId,
            isActive: true,
          },
        });

        if (!existingPermission) {
          const expiresAt = calculateExpiresAt(permissionRequest.duration);

          await tx.userTemporaryPermission.create({
            data: {
              userId: permissionRequest.userId,
              permissionId: permissionRequest.permissionId,
              expiresAt,
              grantedBy: reviewer.id,
              reason: permissionRequest.reason,
            },
          });
        }
      }

      await tx.permissionLog.create({
        data: {
          userId: permissionRequest.userId,
          permissionId: permissionRequest.permissionId,
          action: status === "approved" ? "grant" : "reject",
          description: reviewNote || (status === "approved" ? "审核通过" : "审核拒绝"),
        },
      });
    });

    await db.notification.create({
      data: {
        userId: permissionRequest.userId,
        type:
          status === "approved"
            ? "permission_approved"
            : "permission_rejected",
        title: status === "approved" ? "权限申请已通过" : "权限申请被驳回",
        content:
          status === "approved"
            ? `您申请的权限「${permissionName}」已通过审核`
            : `您申请的权限「${permissionName}」未通过审核${reviewNote ? `，原因：${reviewNote}` : ""}`,
        isRead: false,
      },
    });

    return NextResponse.json({
      success: true,
      message: `权限申请已${status === "approved" ? "批准" : "拒绝"}`,
    });
  } catch (error) {
    console.error("审核权限申请失败:", error);
    return NextResponse.json(
      { success: false, message: "审核权限申请失败" },
      { status: 500 },
    );
  }
}
