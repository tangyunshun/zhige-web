import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 提交权限申请
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { permissionId, reason, duration } = body;

    // 验证必填字段
    if (!permissionId || !reason || !duration) {
      return NextResponse.json(
        { success: false, message: "请填写所有必填项" },
        { status: 400 }
      );
    }

    // 验证申请理由长度
    if (reason.trim().length < 10) {
      return NextResponse.json(
        { success: false, message: "申请理由至少需要10个字符" },
        { status: 400 }
      );
    }

    // 获取token
    const token = request.cookies.get("zhige_token")?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    // 解析token
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    const userId = parts[0];

    // 检查用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 }
      );
    }

    // 检查用户是否频繁申请权限（一天内申请+撤销超过10次）
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const recentRequestCount = await prisma.permissionRequest.count({
      where: {
        userId: userId,
        createdAt: {
          gte: oneDayAgo,
        },
      },
    });

    if (recentRequestCount >= 10) {
      return NextResponse.json(
        { success: false, message: "您的账号今日的权限申请过于频繁，系统已做限制，请稍后重试" },
        { status: 429 }
      );
    }

    // 检查是否已有待审核的申请
    const existingPending = await prisma.permissionRequest.findFirst({
      where: {
        userId: userId,
        permissionId: permissionId,
        status: "pending",
      },
    });

    if (existingPending) {
      return NextResponse.json(
        { success: false, message: "您已提交过该权限的申请，正在审核中" },
        { status: 400 }
      );
    }

    // 检查是否已有该权限
    const userRoles = await prisma.userRole.findMany({
      where: { userId: userId },
      include: { role: true },
    });

    const userRoleIds = userRoles.map((ur) => ur.roleId);

    // 超级管理员和管理员不需要申请
    if (userRoleIds.includes("super_admin") || userRoleIds.includes("admin")) {
      return NextResponse.json(
        { success: false, message: "您已拥有所有权限" },
        { status: 400 }
      );
    }

    // 检查是否已有该权限
    const existingPermission = await prisma.rolePermission.findFirst({
      where: {
        roleId: {
          in: userRoleIds,
        },
        permissionId: permissionId,
      },
    });

    if (existingPermission) {
      return NextResponse.json(
        { success: false, message: "您已拥有该权限" },
        { status: 400 }
      );
    }

    // 检查是否有有效的临时权限
    const existingTempPermission = await prisma.userTemporaryPermission.findFirst({
      where: {
        userId: userId,
        permissionId: permissionId,
        isActive: true,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (existingTempPermission) {
      return NextResponse.json(
        { success: false, message: "您已拥有该权限" },
        { status: 400 }
      );
    }

    // 创建申请记录
    const permissionRequest = await prisma.permissionRequest.create({
      data: {
        userId: userId,
        permissionId: permissionId,
        reason: reason.trim(),
        duration: duration,
        status: "pending",
      },
    });

    // 创建通知给管理员
    // 获取所有管理员
    const admins = await prisma.userRole.findMany({
      where: {
        roleId: {
          in: ["super_admin", "admin"],
        },
      },
      select: { userId: true },
    });

    // 创建通知
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((admin) => ({
          userId: admin.userId,
          type: "permission_request",
          title: "新的权限申请",
          content: `用户 ${user.username} 申请了新的权限，请及时审核`,
          isRead: false,
          link: "/admin/permissions/requests",
        })),
      });
    }

    return NextResponse.json({
      success: true,
      message: "申请提交成功，请等待管理员审核",
      requestId: permissionRequest.id,
    });
  } catch (error) {
    console.error("提交权限申请失败:", error);
    return NextResponse.json(
      { success: false, message: "提交申请失败，请重试" },
      { status: 500 }
    );
  }
}
