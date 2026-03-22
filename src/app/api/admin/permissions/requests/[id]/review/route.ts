import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 审核权限申请
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: requestId } = await params;
    const body = await request.json();
    const { action, reviewNote } = body;

    if (!action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "无效的审核操作" },
        { status: 400 },
      );
    }

    // 验证管理员权限
    const admin = await getAuthUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (admin.role !== "admin" && admin.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "无权限操作" },
        { status: 403 },
      );
    }

    // 查找申请记录
    const permissionRequest = await db.permissionRequest.findUnique({
      where: { id: requestId },
    });

    if (!permissionRequest) {
      return NextResponse.json(
        { success: false, message: "申请记录不存在" },
        { status: 404 },
      );
    }

    if (permissionRequest.status !== "pending") {
      return NextResponse.json(
        { success: false, message: "该申请已被处理" },
        { status: 400 },
      );
    }

    const now = new Date();
    let expiresAt: Date | null = null;

    // 处理审核
    if (action === "approve") {
      // 根据用户申请的时长计算过期时间
      const duration = permissionRequest.duration || "1_month";
      expiresAt = new Date(now);

      switch (duration) {
        case "1_month":
          expiresAt.setMonth(expiresAt.getMonth() + 1);
          break;
        case "3_months":
          expiresAt.setMonth(expiresAt.getMonth() + 3);
          break;
        case "6_months":
          expiresAt.setMonth(expiresAt.getMonth() + 6);
          break;
        case "1_year":
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);
          break;
        case "permanent":
          expiresAt = null; // 永久权限
          break;
        default:
          expiresAt.setMonth(expiresAt.getMonth() + 1); // 默认1个月
      }

      // 更新申请状态
      await db.permissionRequest.update({
        where: { id: requestId },
        data: {
          status: "approved",
          reviewedBy: admin.id,
          reviewNote: reviewNote || null,
          reviewedAt: now,
        },
      });

      // 创建临时权限记录
      await db.userTemporaryPermission.create({
        data: {
          userId: permissionRequest.userId,
          permissionId: permissionRequest.permissionId,
          grantedBy: admin.id,
          reason: permissionRequest.reason,
          expiresAt: expiresAt,
          isActive: true,
        },
      });

      // 发送通知给用户
      const validityText = expiresAt
        ? `有效期至${expiresAt.toLocaleDateString("zh-CN")}`
        : "永久有效";
      await db.notification.create({
        data: {
          userId: permissionRequest.userId,
          type: "permission_approved",
          title: "权限申请已通过",
          content: `您申请的权限已通过审核，${validityText}`,
          isRead: false,
        },
      });

      return NextResponse.json({
        success: true,
        message: "审核通过",
        data: {
          expiresAt: expiresAt,
        },
      });
    } else {
      // 驳回申请
      await db.permissionRequest.update({
        where: { id: requestId },
        data: {
          status: "rejected",
          reviewedBy: admin.id,
          reviewNote: reviewNote || null,
          reviewedAt: now,
        },
      });

      // 发送通知给用户
      await db.notification.create({
        data: {
          userId: permissionRequest.userId,
          type: "permission_rejected",
          title: "权限申请被驳回",
          content: `您申请的权限未通过审核${reviewNote ? `，原因：${reviewNote}` : ""}，您可以修改后重新申请`,
          isRead: false,
        },
      });

      return NextResponse.json({
        success: true,
        message: "已驳回申请",
      });
    }
  } catch (error) {
    console.error("审核权限申请失败:", error);
    return NextResponse.json(
      { success: false, message: "审核失败，请重试" },
      { status: 500 },
    );
  }
}
