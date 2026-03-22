import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth-utils";

// 获取权限时长对应的天数
function getDurationDays(duration: string): number | null {
  const durationMap: Record<string, number> = {
    "1_month": 30,
    "3_months": 90,
    "6_months": 180,
    "1_year": 365,
  };
  return durationMap[duration] || null;
}

// 取消用户权限
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "无权限访问" },
        { status: 403 }
      );
    }

    const { id: requestId } = await params;
    const body = await request.json();
    const { action, reason, newExpiresAt } = body;

    if (!action || !reason) {
      return NextResponse.json(
        { success: false, message: "缺少必要参数" },
        { status: 400 }
      );
    }

    // 查找申请记录
    const permissionRequest = await prisma.permissionRequest.findUnique({
      where: { id: requestId },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            userProfile: {
              select: {
                nickname: true,
              },
            },
          },
        },
      },
    });

    if (!permissionRequest) {
      return NextResponse.json(
        { success: false, message: "申请记录不存在" },
        { status: 404 }
      );
    }

    if (permissionRequest.status !== "approved" &&
        permissionRequest.status !== "cancelled" &&
        permissionRequest.status !== "revoked") {
      return NextResponse.json(
        { success: false, message: "该申请状态不允许此操作" },
        { status: 400 }
      );
    }

    const targetUserId = permissionRequest.userId;
    const permissionId = permissionRequest.permissionId;

    // 获取权限名称
    const permission = await prisma.permission.findUnique({
      where: { permissionId: permissionId },
      select: { name: true },
    });
    const permissionName = permission?.name || permissionId;

    if (action === "revoke") {
      // 如果是重新开通权限（从cancelled或revoked状态）
      if (permissionRequest.status === "cancelled" || permissionRequest.status === "revoked") {
        // 重新开通权限 - 创建或激活临时权限
        const durationDays = getDurationDays(permissionRequest.duration);
        const expiresAt = durationDays
          ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000)
          : null;

        // 检查是否已有该权限记录
        const existingPermission = await prisma.userTemporaryPermission.findFirst({
          where: {
            userId: targetUserId,
            permissionId: permissionId,
          },
        });

        if (existingPermission) {
          // 更新现有权限
          await prisma.userTemporaryPermission.update({
            where: { id: existingPermission.id },
            data: {
              isActive: true,
              expiresAt: expiresAt,
              updatedAt: new Date(),
            },
          });
        } else {
          // 创建新权限
          await prisma.userTemporaryPermission.create({
            data: {
              userId: targetUserId,
              permissionId: permissionId,
              isActive: true,
              expiresAt: expiresAt,
              grantedBy: user.id,
              reason: reason,
            },
          });
        }

        // 更新申请记录
        await prisma.permissionRequest.update({
          where: { id: requestId },
          data: {
            status: "approved",
            reviewNote: `【权限已重新开通】${reason}`,
            reviewedAt: new Date(),
            reviewedBy: user.id,
          },
        });

        // 创建通知给用户
        await prisma.notification.create({
          data: {
            userId: targetUserId,
            type: "permission_granted",
            title: "权限已重新开通",
            content: `您的「${permissionName}」权限已被管理员重新开通。原因：${reason}`,
            isRead: false,
          },
        });

        // 创建弹窗通知
        await prisma.popupNotification.create({
          data: {
            userId: targetUserId,
            type: "permission_granted",
            title: "权限已重新开通",
            content: `您的「${permissionName}」权限已被管理员重新开通。\n\n原因：${reason}`,
            isRead: false,
          },
        });

        return NextResponse.json({
          success: true,
          message: "权限已重新开通",
        });
      }

      // 取消权限 - 将临时权限设置为失效
      await prisma.userTemporaryPermission.updateMany({
        where: {
          userId: targetUserId,
          permissionId: permissionId,
          isActive: true,
        },
        data: {
          isActive: false,
          updatedAt: new Date(),
        },
      });

      // 更新申请记录，记录操作信息
      await prisma.permissionRequest.update({
        where: { id: requestId },
        data: {
          status: "revoked",
          reviewNote: `【权限被收回】${reason}`,
          reviewedAt: new Date(),
          reviewedBy: user.id,
        },
      });

      // 创建通知给用户
      await prisma.notification.create({
        data: {
          userId: targetUserId,
          type: "permission_revoked",
          title: "权限已被收回",
          content: `您的「${permissionName}」权限已被管理员收回。原因：${reason}`,
          isRead: false,
        },
      });

      // 创建弹窗通知
      await prisma.popupNotification.create({
        data: {
          userId: targetUserId,
          type: "permission_revoked",
          title: "权限已被收回",
          content: `您的「${permissionName}」权限已被管理员收回。\n\n原因：${reason}`,
          isRead: false,
        },
      });

      return NextResponse.json({
        success: true,
        message: "权限已收回",
      });
    } else if (action === "modify") {
      // 修改权限时间
      if (!newExpiresAt) {
        return NextResponse.json(
          { success: false, message: "请提供新的过期时间" },
          { status: 400 }
        );
      }

      const newExpiryDate = new Date(newExpiresAt);
      
      if (isNaN(newExpiryDate.getTime())) {
        return NextResponse.json(
          { success: false, message: "无效的日期格式" },
          { status: 400 }
        );
      }

      // 更新临时权限的过期时间
      await prisma.userTemporaryPermission.updateMany({
        where: {
          userId: targetUserId,
          permissionId: permissionId,
          isActive: true,
        },
        data: {
          expiresAt: newExpiryDate,
          updatedAt: new Date(),
        },
      });

      // 更新申请记录
      await prisma.permissionRequest.update({
        where: { id: requestId },
        data: {
          reviewNote: `【权限时间被修改】${reason}`,
          reviewedAt: new Date(),
          reviewedBy: user.id,
        },
      });

      // 创建通知给用户
      await prisma.notification.create({
        data: {
          userId: targetUserId,
          type: "permission_modified",
          title: "权限时间已调整",
          content: `您的「${permissionName}」权限有效期已被管理员调整。原因：${reason}。新的有效期至：${newExpiryDate.toLocaleDateString("zh-CN")}`,
          isRead: false,
        },
      });

      // 创建弹窗通知
      await prisma.popupNotification.create({
        data: {
          userId: targetUserId,
          type: "permission_modified",
          title: "权限时间已调整",
          content: `您的「${permissionName}」权限有效期已被管理员调整。\n\n原因：${reason}\n新的有效期至：${newExpiryDate.toLocaleDateString("zh-CN")}`,
          isRead: false,
        },
      });

      return NextResponse.json({
        success: true,
        message: "权限时间已修改",
      });
    } else {
      return NextResponse.json(
        { success: false, message: "无效的操作类型" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("管理权限失败:", error);
    return NextResponse.json(
      { success: false, message: "操作失败，请重试" },
      { status: 500 }
    );
  }
}

// 获取用户的临时权限信息
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "无权限访问" },
        { status: 403 }
      );
    }

    const { id: requestId } = await params;

    // 查找申请记录
    const permissionRequest = await prisma.permissionRequest.findUnique({
      where: { id: requestId },
    });

    if (!permissionRequest) {
      return NextResponse.json(
        { success: false, message: "申请记录不存在" },
        { status: 404 }
      );
    }

    // 查找用户的临时权限
    const tempPermission = await prisma.userTemporaryPermission.findFirst({
      where: {
        userId: permissionRequest.userId,
        permissionId: permissionRequest.permissionId,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        hasActivePermission: !!tempPermission,
        expiresAt: tempPermission?.expiresAt || null,
        createdAt: tempPermission?.createdAt || null,
      },
    });
  } catch (error) {
    console.error("获取权限信息失败:", error);
    return NextResponse.json(
      { success: false, message: "获取信息失败" },
      { status: 500 }
    );
  }
}
