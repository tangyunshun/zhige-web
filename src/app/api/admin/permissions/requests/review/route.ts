import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notificationService } from "@/lib/notification-service";

// 审核权限申请
export async function POST(request: NextRequest) {
  try {
    // 从请求中获取用户信息（管理员）
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    // 解析token获取用户ID
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const reviewerId = parts[0];

    // 检查用户是否为管理员
    const reviewer = await db.user.findUnique({
      where: { id: reviewerId },
      select: { role: true },
    });

    if (
      !reviewer ||
      (reviewer.role !== "admin" && reviewer.role !== "super_admin")
    ) {
      return NextResponse.json({ error: "权限不足" }, { status: 403 });
    }

    // 解析请求体
    const { requestId, status, reviewNote } = await request.json();

    if (!requestId || !status || !["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "缺少必要参数或参数无效" },
        { status: 400 },
      );
    }

    // 获取权限申请记录
    const permissionRequest = await db.permissionRequest.findUnique({
      where: { id: requestId },
    });

    if (!permissionRequest) {
      return NextResponse.json(
        { error: "权限申请记录不存在" },
        { status: 404 },
      );
    }

    if (permissionRequest.status !== "pending") {
      return NextResponse.json({ error: "该权限申请已处理" }, { status: 400 });
    }

    // 开始事务
    await db.$transaction(async (prisma) => {
      // 更新权限申请状态
      await prisma.permissionRequest.update({
        where: { id: requestId },
        data: {
          status,
          reviewerId,
          reviewNote,
          reviewedAt: new Date(),
        },
      });

      // 如果批准权限申请，需要更新用户角色或权限
      if (status === "approved") {
        // 这里可以根据实际需求实现权限分配逻辑
        // 例如：更新用户角色或直接分配权限
        // 暂时只更新申请状态，实际权限分配需要根据具体业务逻辑实现
      }
    });

    // 发送通知给用户
    if (permissionRequest) {
      // 获取权限名称
      const permission = await db.permission.findUnique({
        where: { permissionId: permissionRequest.permissionId },
        select: { name: true },
      });

      const permissionName = permission?.name || permissionRequest.permissionId;

      await notificationService.sendPermissionRequestStatusNotification(
        permissionRequest.userId,
        permissionName,
        status as "approved" | "rejected",
        reviewNote,
      );
    }

    return NextResponse.json({
      success: true,
      message: `权限申请已${status === "approved" ? "批准" : "拒绝"}`,
    });
  } catch (error) {
    console.error("审核权限申请失败:", error);
    return NextResponse.json({ error: "审核权限申请失败" }, { status: 500 });
  }
}
