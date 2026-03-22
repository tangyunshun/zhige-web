import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

async function logAdminOperation(
  adminId: string,
  targetUserId: string,
  operationType: string,
  operationData: any,
  status: string = "success",
  errorMessage?: string,
) {
  try {
    await db.adminOperationLog.create({
      data: {
        adminId,
        targetUserId,
        operationType,
        operationData: JSON.stringify(operationData),
        status,
        errorMessage,
      },
    });
  } catch (error) {
    console.error("记录管理员操作日志失败:", error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (admin.role !== "admin" && admin.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { userIds, action, reason } = body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "请选择要操作的用户" },
        { status: 400 },
      );
    }

    // 验证操作原因（封禁和警告操作需要原因）
    if (
      (action === "ban" || action === "warn") &&
      (!reason || reason.trim().length < 5)
    ) {
      return NextResponse.json(
        { success: false, message: "请提供操作原因（至少5个字符）" },
        { status: 400 },
      );
    }

    const existingUsers = await db.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, username: true, status: true },
    });

    if (existingUsers.length !== userIds.length) {
      return NextResponse.json(
        { success: false, message: "部分用户不存在" },
        { status: 404 },
      );
    }

    for (const user of existingUsers) {
      const userWithRoles = await db.user.findUnique({
        where: { id: user.id },
        include: {
          userRoles: {
            include: { role: true },
          },
        },
      });

      if (!userWithRoles) continue;

      const targetRoles = userWithRoles.userRoles.map((ur) => ur.role.roleId);
      const isTargetSuperAdmin = targetRoles.includes("super_admin");
      const isTargetAdmin = targetRoles.includes("admin");

      if (admin.role === "super_admin") {
        if (isTargetSuperAdmin && user.id !== admin.id) {
          return NextResponse.json(
            { success: false, message: "不能操作其他超级管理员" },
            { status: 403 },
          );
        }
      } else if (admin.role === "admin") {
        if (isTargetSuperAdmin || isTargetAdmin) {
          return NextResponse.json(
            { success: false, message: "管理员不能操作其他管理员或超级管理员" },
            { status: 403 },
          );
        }
      }
    }

    let updateData: any = {};
    let actionDescription = "";
    let operationType = "";

    switch (action) {
      case "activate":
      case "unban":
        updateData.status = "active";
        actionDescription = "批量启用用户";
        operationType = "batch_activate_user";
        break;
      case "ban":
        updateData.status = "banned";
        actionDescription = "批量禁用用户";
        operationType = "batch_ban_user";
        break;
      case "warn":
        updateData.status = "warning";
        actionDescription = "批量警告用户";
        operationType = "batch_warn_user";
        break;
      case "whitelist":
        // 白名单操作 - 将用户标记为白名单状态
        updateData.status = "active";
        updateData.isWhitelisted = true;
        actionDescription = "批量加入白名单";
        operationType = "batch_whitelist_user";
        break;
      default:
        return NextResponse.json(
          { success: false, message: "不支持的操作类型" },
          { status: 400 },
        );
    }

    await db.user.updateMany({
      where: { id: { in: userIds } },
      data: updateData,
    });

    for (const user of existingUsers) {
      await logAdminOperation(admin.id, user.id, operationType, {
        action,
        previousStatus: user.status,
        newStatus: updateData.status,
        reason: reason || "",
      });
    }

    return NextResponse.json({
      success: true,
      message: `${actionDescription}成功`,
      data: { affectedCount: userIds.length },
    });
  } catch (error) {
    console.error("批量操作失败:", error);
    return NextResponse.json(
      { success: false, message: "批量操作失败" },
      { status: 500 },
    );
  }
}
