import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";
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
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.PERMISSION.REQUEST_MANAGE,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, message: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const body = await request.json();
    const { requestIds, status, reviewNote } = body;

    if (!Array.isArray(requestIds) || requestIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "请选择要审核的申请" },
        { status: 400 },
      );
    }

    if (!["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "无效的审核状态" },
        { status: 400 },
      );
    }

    const pendingRequests = await db.permissionRequest.findMany({
      where: {
        id: { in: requestIds },
        status: "pending",
      },
    });

    if (pendingRequests.length === 0) {
      return NextResponse.json(
        { success: false, message: "没有待审核的申请" },
        { status: 400 },
      );
    }

    const pendingRequestIds = pendingRequests.map((req) => req.id);

    await db.$transaction(async (tx) => {
      await tx.permissionRequest.updateMany({
        where: {
          id: { in: pendingRequestIds },
        },
        data: {
          status,
          reviewedAt: new Date(),
          reviewedBy: permissionResult.user.id,
          reviewNote: reviewNote || null,
        },
      });

      if (status === "approved") {
        for (const req of pendingRequests) {
          const existingPermission = await tx.userTemporaryPermission.findFirst({
            where: {
              userId: req.userId,
              permissionId: req.permissionId,
              isActive: true,
            },
          });

          if (!existingPermission) {
            const expiresAt = calculateExpiresAt(req.duration);

            await tx.userTemporaryPermission.create({
              data: {
                userId: req.userId,
                permissionId: req.permissionId,
                expiresAt,
                grantedBy: permissionResult.user.id,
                reason: req.reason,
              },
            });
          }
        }
      }

      for (const req of pendingRequests) {
        await tx.permissionLog.create({
          data: {
            userId: req.userId,
            permissionId: req.permissionId,
            action: status === "approved" ? "grant" : "reject",
            description: reviewNote || (status === "approved" ? "批量审核通过" : "批量审核拒绝"),
          },
        });
      }
    });

    const permissionNameMap = new Map<string, string>();
    for (const req of pendingRequests) {
      if (!permissionNameMap.has(req.permissionId)) {
        permissionNameMap.set(req.permissionId, getPermissionName(req.permissionId));
      }
    }

    const userPermissionMap = new Map<string, string[]>();
    for (const req of pendingRequests) {
      if (!userPermissionMap.has(req.userId)) {
        userPermissionMap.set(req.userId, []);
      }
      const permissionName = permissionNameMap.get(req.permissionId) || req.permissionId;
      userPermissionMap.get(req.userId)!.push(permissionName);
    }

    for (const [userId, permissionNames] of userPermissionMap) {
      await db.notification.create({
        data: {
          userId,
          type:
            status === "approved"
              ? "permission_approved"
              : "permission_rejected",
          title: status === "approved" ? "权限申请已通过" : "权限申请被驳回",
          content:
            status === "approved"
              ? `您申请的 ${permissionNames.length} 个权限已通过审核`
              : `您申请的 ${permissionNames.length} 个权限未通过审核${reviewNote ? `，原因：${reviewNote}` : ""}`,
          isRead: false,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: `已批量${status === "approved" ? "批准" : "拒绝"} ${pendingRequestIds.length} 条申请`,
    });
  } catch (error) {
    console.error("批量审核权限申请失败:", error);
    return NextResponse.json(
      { success: false, message: "批量审核失败" },
      { status: 500 },
    );
  }
}
